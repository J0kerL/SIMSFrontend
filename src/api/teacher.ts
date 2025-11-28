import { http } from "@/utils/request";
import type {
  Teacher,
  TeacherDTO,
  PageQueryTeacherDTO,
  PageResult,
} from "@/types";

// 分页查询教师
export const getTeacherPage = (params: PageQueryTeacherDTO) => {
  return http.get<PageResult<Teacher>>("/teacher/page", { params });
};

// 根据ID获取教师
export const getTeacherById = (id: number) => {
  return http.get<Teacher>(`/teacher/${id}`);
};

// 添加教师
export const addTeacher = (data: TeacherDTO) => {
  return http.post<Teacher>("/teacher/add", data);
};

// 更新教师
export const updateTeacher = (data: TeacherDTO) => {
  return http.put<string>("/teacher/update", data);
};

// 删除教师
export const deleteTeachers = (ids: number[]) => {
  return http.delete<string>("/teacher/delete", { data: ids });
};
