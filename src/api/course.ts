import { http } from "@/utils/request";
import type {
  Course,
  CourseDTO,
  PageQueryCourseDTO,
  PageResult,
} from "@/types";

// 分页查询课程
export const getCoursePage = (params: PageQueryCourseDTO) => {
  return http.get<PageResult<Course>>("/course/page", { params });
};

// 根据ID获取课程
export const getCourseById = (id: number) => {
  return http.get<Course>(`/course/${id}`);
};

// 添加课程
export const addCourse = (data: CourseDTO) => {
  return http.post<Course>("/course/add", data);
};

// 更新课程
export const updateCourse = (data: CourseDTO) => {
  return http.put<string>("/course/update", data);
};

// 删除课程
export const deleteCourses = (ids: number[]) => {
  return http.delete<string>("/course/delete", { data: ids });
};
