import { http } from "@/utils/request";
import type {
  LoginRequest,
  RegisterRequest,
  User,
  UserDTO,
  UpdateProfileDTO,
  ChangePasswordDTO,
  ResetPasswordDTO,
  PageResult,
} from "@/types";

// 用户登录
export const login = (data: LoginRequest) => {
  return http.post<string>("/user/login", data);
};

// 用户注册
export const register = (data: RegisterRequest) => {
  return http.post<User>("/user/register", data);
};

// 退出登录
export const logout = () => {
  return http.post<string>("/user/logout");
};

// 获取个人信息
export const getProfile = () => {
  return http.get<User>("/user/profile");
};

// 更新个人信息
export const updateProfile = (data: UpdateProfileDTO) => {
  return http.put<string>("/user/updateProfile", data);
};

// 分页查询用户
export const getUserPage = (params: any) => {
  return http.get<PageResult<User>>("/user/page", { params });
};

// 根据ID获取用户
export const getUserById = (id: number) => {
  return http.get<User>(`/user/${id}`);
};

// 添加用户
export const addUser = (data: UserDTO) => {
  return http.post<User>("/user/addUser", data);
};

// 更新用户
export const updateUser = (data: UserDTO) => {
  return http.put<string>("/user/updateUser", data);
};

// 删除用户
export const deleteUsers = (ids: number[]) => {
  return http.delete<string>("/user/deleteUser", { data: ids });
};

// 修改密码（当前用户）
export const changePassword = (data: ChangePasswordDTO) => {
  return http.put<string>("/user/changePassword", data);
};

// 重置密码（忘记密码场景，无需登录）
export const resetPassword = (data: ResetPasswordDTO) => {
  return http.post<string>("/user/resetPassword", data);
};
