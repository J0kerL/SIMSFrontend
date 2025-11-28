import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { useUserStore } from "@/stores/user";

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login.vue"),
    meta: { requiresAuth: false },
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: () => import("@/views/ForgotPassword.vue"),
    meta: { requiresAuth: false },
  },
  {
    path: "/",
    component: () => import("@/layouts/MainLayout.vue"),
    redirect: "/dashboard",
    meta: { requiresAuth: true },
    children: [
      {
        path: "dashboard",
        name: "Dashboard",
        component: () => import("@/views/Dashboard.vue"),
        meta: { title: "首页", icon: "home" },
      },
      {
        path: "students",
        name: "Students",
        component: () => import("@/views/student/StudentList.vue"),
        meta: { title: "学生管理", icon: "people" },
      },
      {
        path: "teachers",
        name: "Teachers",
        component: () => import("@/views/teacher/TeacherList.vue"),
        meta: { title: "教师管理", icon: "school" },
      },
      {
        path: "courses",
        name: "Courses",
        component: () => import("@/views/course/CourseList.vue"),
        meta: { title: "课程管理", icon: "book" },
      },
      {
        path: "majors",
        name: "Majors",
        component: () => import("@/views/major/MajorList.vue"),
        meta: { title: "专业管理", icon: "library" },
      },
      {
        path: "classes",
        name: "Classes",
        component: () => import("@/views/clazz/ClazzList.vue"),
        meta: { title: "班级管理", icon: "albums" },
      },
      {
        path: "scores",
        name: "Scores",
        component: () => import("@/views/score/ScoreList.vue"),
        meta: { title: "成绩管理", icon: "stats-chart" },
      },
      {
        path: "users",
        name: "Users",
        component: () => import("@/views/user/UserList.vue"),
        meta: { title: "用户管理", icon: "person-circle" },
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("@/views/Profile.vue"),
        meta: { title: "个人信息", icon: "settings" },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("@/views/NotFound.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();

  // 不需要认证的页面
  if (to.meta.requiresAuth === false) {
    if (userStore.isLoggedIn) {
      next("/dashboard");
    } else {
      next();
    }
    return;
  }

  // 需要认证的页面
  if (!userStore.isLoggedIn) {
    next("/login");
    return;
  }

  // 如果已登录但没有用户信息，获取用户信息
  if (!userStore.userInfo) {
    await userStore.fetchUserInfo();
  }

  next();
});

export default router;
