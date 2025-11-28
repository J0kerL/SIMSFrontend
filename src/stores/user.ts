import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { User } from "@/types";
import { login as loginApi, logout as logoutApi, getProfile } from "@/api/user";
import router from "@/router";

export const useUserStore = defineStore("user", () => {
  const token = ref<string>(localStorage.getItem("token") || "");
  const userInfo = ref<User | null>(null);

  const isLoggedIn = computed(() => !!token.value);
  const isAdmin = computed(() => userInfo.value?.userType === "ADMIN");

  // 登录
  async function login(username: string, password: string) {
    const res = await loginApi({ username, password });
    token.value = res.data;
    localStorage.setItem("token", res.data);
    await fetchUserInfo();
    return res;
  }

  // 获取用户信息
  async function fetchUserInfo() {
    if (!token.value) return;
    try {
      const res = await getProfile();
      userInfo.value = res.data;
    } catch (error) {
      logout();
    }
  }

  // 退出登录
  async function logout() {
    try {
      if (token.value) {
        await logoutApi();
      }
    } catch (error) {
      // 忽略错误
    } finally {
      token.value = "";
      userInfo.value = null;
      localStorage.removeItem("token");
      router.push("/login");
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isAdmin,
    login,
    fetchUserInfo,
    logout,
  };
});
