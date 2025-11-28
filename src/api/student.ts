import { http } from "@/utils/request";
import type {
  Student,
  StudentDTO,
  PageQueryStudentDTO,
  PageResult,
} from "@/types";

// 分页查询学生
export const getStudentPage = (params: PageQueryStudentDTO) => {
  return http.get<PageResult<Student>>("/student/page", { params });
};

// 根据ID获取学生
export const getStudentById = (id: number) => {
  return http.get<Student>(`/student/${id}`);
};

// 添加学生
export const addStudent = (data: StudentDTO) => {
  return http.post<Student>("/student/add", data);
};

// 更新学生
export const updateStudent = (data: StudentDTO) => {
  return http.put<string>("/student/update", data);
};

// 删除学生
export const deleteStudents = (ids: number[]) => {
  return http.delete<string>("/student/delete", { data: ids });
};
