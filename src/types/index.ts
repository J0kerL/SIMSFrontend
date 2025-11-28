// 通用响应结构
export interface Result<T = any> {
  code: number;
  msg: string;
  data: T;
}

// 分页结果
export interface PageResult<T = any> {
  total: number;
  records: T[];
}

// 分页查询参数
export interface PageQuery {
  page: number;
  pageSize: number;
}

// 用户相关
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  realName?: string;
  phone?: string;
  email?: string;
  userType: "ADMIN" | "TEACHER";
}

export interface User {
  id: number;
  username: string;
  realName: string;
  phone: string;
  email: string;
  userType: "ADMIN" | "TEACHER";
  status: "ACTIVE" | "INACTIVE";
  createTime: string;
  updateTime: string;
}

export interface UpdateProfileDTO {
  realName?: string;
  phone?: string;
  email?: string;
}

// 修改密码
export interface ChangePasswordDTO {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// 重置密码（忘记密码场景）
export interface ResetPasswordDTO {
  username: string;
  email?: string;
  phone?: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserDTO {
  id?: number;
  username: string;
  password?: string;
  realName?: string;
  phone?: string;
  email?: string;
  userType: "ADMIN" | "TEACHER";
  status?: "ACTIVE" | "INACTIVE";
}

// 学生相关
export interface Student {
  id: number;
  studentNumber: string;
  name: string;
  gender: "MALE" | "FEMALE";
  phone: string;
  email: string;
  address: string;
  enrollmentDate: string;
  majorId: number;
  classId: number;
  status: "ACTIVE" | "INACTIVE" | "GRADUATED" | "TRANSFERRED";
  createTime: string;
  updateTime: string;
}

export interface StudentDTO {
  id?: number;
  studentNumber: string;
  name: string;
  gender: "MALE" | "FEMALE";
  phone?: string;
  email?: string;
  address?: string;
  enrollmentDate: string;
  majorId?: number;
  classId?: number;
  status?: "ACTIVE" | "INACTIVE" | "GRADUATED" | "TRANSFERRED";
}

export interface PageQueryStudentDTO extends PageQuery {
  studentNumber?: string;
  name?: string;
  majorId?: number;
  classId?: number;
  status?: string;
}

// 教师相关
export interface Teacher {
  id: number;
  employeeNumber: string;
  name: string;
  gender: "MALE" | "FEMALE";
  phone: string;
  email: string;
  department: string;
  title: string;
  hireDate: string;
  status: "ACTIVE" | "INACTIVE" | "RETIRED";
  createTime: string;
  updateTime: string;
}

export interface TeacherDTO {
  id?: number;
  employeeNumber: string;
  name: string;
  gender: "MALE" | "FEMALE";
  phone?: string;
  email?: string;
  department?: string;
  title?: string;
  hireDate: string;
  status?: "ACTIVE" | "INACTIVE" | "RETIRED";
}

export interface PageQueryTeacherDTO extends PageQuery {
  employeeNumber?: string;
  name?: string;
  department?: string;
  status?: string;
}

// 课程相关
export interface Course {
  id: number;
  code: string;
  name: string;
  credit: number;
  hours: number;
  description: string;
  teacher: string;
  createTime: string;
  updateTime: string;
}

export interface CourseDTO {
  id?: number;
  code: string;
  name: string;
  credit: number;
  hours: number;
  description?: string;
  teacher?: string;
}

export interface PageQueryCourseDTO extends PageQuery {
  code?: string;
  name?: string;
  teacher?: string;
}

// 专业相关
export interface Major {
  id: number;
  name: string;
  code: string;
  description: string;
  college: string;
  createTime: string;
  updateTime: string;
}

export interface MajorDTO {
  id?: number;
  name: string;
  code: string;
  description?: string;
  college?: string;
}

export interface PageQueryMajorDTO extends PageQuery {
  name?: string;
  code?: string;
  college?: string;
}

// 班级相关
export interface Clazz {
  id: number;
  name: string;
  majorId: number;
  grade: string;
  advisor: string;
  createTime: string;
  updateTime: string;
}

export interface ClazzDTO {
  id?: number;
  name: string;
  majorId: number;
  grade: string;
  advisor?: string;
}

export interface PageQueryClazzDTO extends PageQuery {
  name?: string;
  majorId?: number;
  grade?: string;
}

// 成绩相关
export interface Score {
  id: number;
  studentId: number;
  courseId: number;
  score: number;
  grade: string;
  semester: string;
  examDate: string;
  createTime: string;
  updateTime: string;
}

export interface ScoreDTO {
  id?: number;
  studentId: number;
  courseId: number;
  score: number;
  grade?: string;
  semester: string;
  examDate?: string;
}

export interface PageQueryScoreDTO extends PageQuery {
  studentId?: number;
  courseId?: number;
  semester?: string;
}
