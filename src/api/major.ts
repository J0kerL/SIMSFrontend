import { http } from "@/utils/request";
import type { Major, MajorDTO, PageQueryMajorDTO, PageResult } from "@/types";

// 分页查询专业
export const getMajorPage = (params: PageQueryMajorDTO) => {
  return http.get<PageResult<Major>>("/major/page", { params });
};

// 根据ID获取专业
export const getMajorById = (id: number) => {
  return http.get<Major>(`/major/${id}`);
};

// 添加专业
export const addMajor = (data: MajorDTO) => {
  return http.post<Major>("/major/add", data);
};

// 更新专业
export const updateMajor = (data: MajorDTO) => {
  return http.put<string>("/major/update", data);
};

// 删除专业
export const deleteMajors = (ids: number[]) => {
  return http.delete<string>("/major/delete", { data: ids });
};

// 获取所有专业（用于下拉选择）
export const getAllMajors = () => {
  return http.get<PageResult<Major>>("/major/page", {
    params: { page: 1, pageSize: 1000 },
  });
};
