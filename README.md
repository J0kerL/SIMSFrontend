# 学生信息管理系统前端

基于 Vue 3 + Vite + TypeScript + Pinia + Naive UI 构建的学生信息管理系统前端项目。

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **Vite** - 下一代前端构建工具
- **TypeScript** - JavaScript 的超集
- **Pinia** - Vue 3 状态管理库
- **Vue Router** - Vue.js 官方路由
- **Naive UI** - Vue 3 组件库
- **Axios** - HTTP 请求库

## 功能模块

- 用户登录/退出
- 首页仪表盘
- 学生管理（增删改查）
- 教师管理（增删改查）
- 课程管理（增删改查）
- 专业管理（增删改查）
- 班级管理（增删改查）
- 成绩管理（增删改查）
- 用户管理（增删改查）
- 个人信息修改

## 项目结构

```
src/
├── api/          # API 接口
├── layouts/      # 布局组件
├── router/       # 路由配置
├── stores/       # Pinia 状态管理
├── styles/       # 全局样式
├── types/        # TypeScript 类型定义
├── utils/        # 工具函数
├── views/        # 页面组件
├── App.vue       # 根组件
└── main.ts       # 入口文件
```

## 开发环境

确保已安装 Node.js 16+ 版本。

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

开发服务器将在 http://localhost:3000 启动。

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 后端配置

开发环境下，前端通过 Vite 代理将 `/api` 请求转发到后端服务器 `http://localhost:8080`。

如需修改后端地址，请编辑 `vite.config.ts` 中的 `proxy` 配置。

## 默认账号

- 用户名: `admin`
- 密码: `admin123`

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88
