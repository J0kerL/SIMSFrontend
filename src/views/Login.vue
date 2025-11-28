<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  NSpace,
  NIcon,
  useMessage,
} from "naive-ui";
import { PersonOutline, LockClosedOutline } from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";

const router = useRouter();
const userStore = useUserStore();
const message = useMessage();

// 挂载全局message
onMounted(() => {
  window.$message = message;
});

const formRef = ref();
const loading = ref(false);

const formModel = ref({
  username: "",
  password: "",
});

const rules = {
  username: {
    required: true,
    message: "请输入用户名",
    trigger: "blur",
  },
  password: {
    required: true,
    message: "请输入密码",
    trigger: "blur",
  },
};

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    loading.value = true;
    await userStore.login(formModel.value.username, formModel.value.password);
    message.success("登录成功");
    router.push("/dashboard");
  } catch (error: any) {
    // 错误已在请求拦截器中提示，此处不再重复
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="login-container">
    <!-- 左侧背景区域 -->
    <div class="login-left">
      <div class="left-content">
        <div class="brand">
          <img src="/vite.svg" alt="Logo" class="brand-logo" />
          <h1 class="brand-title">学生信息管理系统</h1>
          <p class="brand-subtitle">Student Information Management System</p>
        </div>
      </div>

      <!-- 装饰元素 -->
      <div class="decoration">
        <div class="circle circle-1"></div>
        <div class="circle circle-2"></div>
        <div class="circle circle-3"></div>
        <div class="dot-pattern"></div>
      </div>
    </div>

    <!-- 右侧登录表单 -->
    <div class="login-right">
      <div class="login-box">
        <div class="login-header">
          <h2 class="login-title">欢迎登录</h2>
          <p class="login-subtitle">请输入您的账号信息</p>
        </div>

        <n-form
          ref="formRef"
          :model="formModel"
          :rules="rules"
          size="large"
          class="login-form"
        >
          <n-form-item path="username">
            <n-input
              v-model:value="formModel.username"
              placeholder="请输入用户名"
              @keyup.enter="handleSubmit"
            >
              <template #prefix>
                <n-icon :component="PersonOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <n-form-item path="password">
            <n-input
              v-model:value="formModel.password"
              type="password"
              show-password-on="click"
              placeholder="请输入密码"
              @keyup.enter="handleSubmit"
            >
              <template #prefix>
                <n-icon :component="LockClosedOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <div class="form-options">
            <router-link to="/forgot-password" class="forgot-link">
              忘记密码？
            </router-link>
          </div>

          <n-space vertical :size="20" style="width: 100%; margin-top: 12px">
            <n-button
              type="primary"
              block
              :loading="loading"
              @click="handleSubmit"
              class="login-btn"
            >
              登 录
            </n-button>
          </n-space>
        </n-form>

        <div class="login-footer">
          <p>© 2024 学生信息管理系统 · 安全登录</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  background: #f8faf9;
}

/* 左侧区域 */
.login-left {
  flex: 1;
  background: linear-gradient(135deg, #e7f5ee 0%, #d4ede0 50%, #c5e6d4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 40px;
}

.left-content {
  position: relative;
  z-index: 10;
  max-width: 480px;
}

.brand {
  margin-bottom: 0;
  text-align: center;
}

.brand-logo {
  width: 72px;
  height: 72px;
  margin-bottom: 20px;
  filter: drop-shadow(0 4px 12px rgba(24, 160, 88, 0.3));
}

.brand-title {
  font-size: 32px;
  font-weight: 700;
  color: #18a058;
  margin: 0 0 12px 0;
  letter-spacing: 1px;
}

.brand-subtitle {
  font-size: 14px;
  color: #52c41a;
  margin: 0;
  opacity: 0.8;
}

/* 装饰元素 */
.decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(24, 160, 88, 0.08);
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -80px;
  left: -80px;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: 10%;
  right: -60px;
}

.circle-3 {
  width: 150px;
  height: 150px;
  bottom: -40px;
  left: 30%;
}

.dot-pattern {
  position: absolute;
  top: 20%;
  right: 10%;
  width: 100px;
  height: 100px;
  background-image: radial-gradient(
    circle,
    rgba(24, 160, 88, 0.2) 2px,
    transparent 2px
  );
  background-size: 20px 20px;
}

/* 右侧登录区域 */
.login-right {
  width: 480px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #fff;
}

.login-box {
  width: 100%;
  max-width: 360px;
}

.login-header {
  margin-bottom: 40px;
}

.login-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.login-subtitle {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.login-form {
  margin-top: 24px;
}

.login-form :deep(.n-input) {
  height: 48px;
}

.login-form :deep(.n-input__input-el) {
  height: 48px;
}

.login-btn {
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.login-footer {
  margin-top: 48px;
  text-align: center;
}

.login-footer p {
  font-size: 12px;
  color: #bbb;
  margin: 0;
}

.form-options {
  display: flex;
  justify-content: flex-end;
  margin-top: -8px;
  margin-bottom: 8px;
}

.forgot-link {
  font-size: 13px;
  color: #18a058;
  text-decoration: none;
  transition: color 0.2s;
}

.forgot-link:hover {
  color: #36ad6a;
  text-decoration: underline;
}

/* 响应式 */
@media (max-width: 900px) {
  .login-container {
    flex-direction: column;
  }

  .login-left {
    display: none;
  }

  .login-right {
    width: 100%;
    min-height: 100vh;
  }
}
</style>
