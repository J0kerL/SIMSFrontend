import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { useMessage } from "naive-ui";
import { useUserStore } from "@/stores/user";
import router from "@/router";
import type { Result } from "@/types";

// 创建axios实例
const request = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<Result>) => {
    const { code, msg, data } = response.data;

    if (code === 200) {
      return response.data as any;
    }

    // 业务错误
    window.$message?.error(msg || "请求失败");
    return Promise.reject(new Error(msg || "请求失败"));
  },
  (error) => {
    const { response } = error;

    if (response) {
      const { status, data } = response;

      switch (status) {
        case 401:
          // 未授权，清除token并跳转登录
          const userStore = useUserStore();
          userStore.logout();
          router.push("/login");
          window.$message?.error("登录已过期，请重新登录");
          break;
        case 403:
          window.$message?.error("没有权限访问该资源");
          break;
        case 404:
          window.$message?.error("请求的资源不存在");
          break;
        case 500:
          window.$message?.error(data?.msg || "服务器内部错误");
          break;
        default:
          window.$message?.error(data?.msg || "请求失败");
      }
    } else {
      window.$message?.error("网络连接失败");
    }

    return Promise.reject(error);
  }
);

// 封装请求方法
export const http = {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<Result<T>> {
    return request.get(url, config);
  },

  post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<Result<T>> {
    return request.post(url, data, config);
  },

  put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<Result<T>> {
    return request.put(url, data, config);
  },

  delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<Result<T>> {
    return request.delete(url, config);
  },
};

export default request;

// 全局消息提示类型声明
declare global {
  interface Window {
    $message: ReturnType<typeof useMessage> | undefined;
  }
}
