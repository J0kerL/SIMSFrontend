import { http } from "@/utils/request";
import type { Clazz, ClazzDTO, PageQueryClazzDTO, PageResult } from "@/types";

// 分页查询班级
export const getClazzPage = (params: PageQueryClazzDTO) => {
  return http.get<PageResult<Clazz>>("/clazz/page", { params });
};

// 根据ID获取班级
export const getClazzById = (id: number) => {
  return http.get<Clazz>(`/clazz/${id}`);
};

// 添加班级
export const addClazz = (data: ClazzDTO) => {
  return http.post<Clazz>("/clazz/add", data);
};

// 更新班级
export const updateClazz = (data: ClazzDTO) => {
  return http.put<string>("/clazz/update", data);
};

// 删除班级
export const deleteClazzs = (ids: number[]) => {
  return http.delete<string>("/clazz/delete", { data: ids });
};

// 获取所有班级（用于下拉选择）
export const getAllClazzs = () => {
  return http.get<PageResult<Clazz>>("/clazz/page", {
    params: { page: 1, pageSize: 1000 },
  });
};
