<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  NSpace,
  NIcon,
  NRadioGroup,
  NRadioButton,
  useMessage,
} from "naive-ui";
import {
  PersonOutline,
  LockClosedOutline,
  MailOutline,
  CallOutline,
  ArrowBackOutline,
} from "@vicons/ionicons5";
import { resetPassword } from "@/api/user";
import type { ResetPasswordDTO } from "@/types";

const router = useRouter();
const message = useMessage();

// 挂载全局message
onMounted(() => {
  window.$message = message;
});

const formRef = ref();
const loading = ref(false);

// 验证方式：email 或 phone
const verifyType = ref<"email" | "phone">("email");

const formModel = ref<ResetPasswordDTO>({
  username: "",
  email: "",
  phone: "",
  newPassword: "",
  confirmPassword: "",
});

// 动态校验规则
const rules = computed(() => ({
  username: {
    required: true,
    message: "请输入用户名",
    trigger: "blur",
  },
  email:
    verifyType.value === "email"
      ? [
          { required: true, message: "请输入邮箱", trigger: "blur" },
          { type: "email", message: "请输入正确的邮箱格式", trigger: "blur" },
        ]
      : [],
  phone:
    verifyType.value === "phone"
      ? [
          { required: true, message: "请输入手机号", trigger: "blur" },
          {
            pattern: /^1[3-9]\d{9}$/,
            message: "请输入正确的手机号格式",
            trigger: "blur",
          },
        ]
      : [],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, message: "密码长度至少6位", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请确认新密码", trigger: "blur" },
    {
      validator: (_rule: any, value: string) => {
        if (value !== formModel.value.newPassword) {
          return new Error("两次输入的密码不一致");
        }
        return true;
      },
      trigger: "blur",
    },
  ],
}));

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    loading.value = true;

    // 构建请求数据
    const data: ResetPasswordDTO = {
      username: formModel.value.username,
      newPassword: formModel.value.newPassword,
      confirmPassword: formModel.value.confirmPassword,
    };

    // 根据验证方式添加对应字段
    if (verifyType.value === "email") {
      data.email = formModel.value.email;
    } else {
      data.phone = formModel.value.phone;
    }

    await resetPassword(data);
    message.success("密码重置成功，请使用新密码登录");
    router.push("/login");
  } catch (error: any) {
    // 错误已在请求拦截器中提示，此处不再重复
  } finally {
    loading.value = false;
  }
}

function goBack() {
  router.push("/login");
}
</script>

<template>
  <div class="forgot-container">
    <!-- 左侧背景区域 -->
    <div class="forgot-left">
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

    <!-- 右侧重置密码表单 -->
    <div class="forgot-right">
      <div class="forgot-box">
        <div class="forgot-header">
          <h2 class="forgot-title">重置密码</h2>
          <p class="forgot-subtitle">请输入您的账号信息进行身份验证</p>
        </div>

        <n-form
          ref="formRef"
          :model="formModel"
          :rules="rules"
          size="large"
          class="forgot-form"
        >
          <!-- 用户名 -->
          <n-form-item path="username">
            <n-input
              v-model:value="formModel.username"
              placeholder="请输入用户名"
            >
              <template #prefix>
                <n-icon :component="PersonOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <!-- 验证方式选择 -->
          <n-form-item>
            <n-radio-group v-model:value="verifyType" style="width: 100%">
              <n-radio-button value="email" style="flex: 1; text-align: center">
                邮箱验证
              </n-radio-button>
              <n-radio-button value="phone" style="flex: 1; text-align: center">
                手机验证
              </n-radio-button>
            </n-radio-group>
          </n-form-item>

          <!-- 邮箱输入 -->
          <n-form-item v-if="verifyType === 'email'" path="email">
            <n-input v-model:value="formModel.email" placeholder="请输入邮箱">
              <template #prefix>
                <n-icon :component="MailOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <!-- 手机号输入 -->
          <n-form-item v-if="verifyType === 'phone'" path="phone">
            <n-input v-model:value="formModel.phone" placeholder="请输入手机号">
              <template #prefix>
                <n-icon :component="CallOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <!-- 新密码 -->
          <n-form-item path="newPassword">
            <n-input
              v-model:value="formModel.newPassword"
              type="password"
              show-password-on="click"
              placeholder="请输入新密码（至少6位）"
            >
              <template #prefix>
                <n-icon :component="LockClosedOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <!-- 确认新密码 -->
          <n-form-item path="confirmPassword">
            <n-input
              v-model:value="formModel.confirmPassword"
              type="password"
              show-password-on="click"
              placeholder="请再次输入新密码"
              @keyup.enter="handleSubmit"
            >
              <template #prefix>
                <n-icon :component="LockClosedOutline" color="#999" />
              </template>
            </n-input>
          </n-form-item>

          <n-space vertical :size="16" style="width: 100%; margin-top: 12px">
            <n-button
              type="primary"
              block
              :loading="loading"
              @click="handleSubmit"
              class="submit-btn"
            >
              重置密码
            </n-button>
            <n-button block quaternary @click="goBack" class="back-btn">
              <template #icon>
                <n-icon :component="ArrowBackOutline" />
              </template>
              返回登录
            </n-button>
          </n-space>
        </n-form>

        <div class="forgot-footer">
          <p>© 2024 学生信息管理系统 · 安全验证</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.forgot-container {
  min-height: 100vh;
  display: flex;
  background: #f8faf9;
}

/* 左侧区域 */
.forgot-left {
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

/* 右侧重置密码区域 */
.forgot-right {
  width: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #fff;
}

.forgot-box {
  width: 100%;
  max-width: 400px;
}

.forgot-header {
  margin-bottom: 32px;
}

.forgot-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.forgot-subtitle {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.forgot-form {
  margin-top: 24px;
}

.forgot-form :deep(.n-input) {
  height: 48px;
}

.forgot-form :deep(.n-input__input-el) {
  height: 48px;
}

.forgot-form :deep(.n-radio-group) {
  display: flex;
  width: 100%;
}

.forgot-form :deep(.n-radio-button) {
  flex: 1;
}

.submit-btn {
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.back-btn {
  height: 40px;
  font-size: 14px;
  color: #666;
}

.forgot-footer {
  margin-top: 40px;
  text-align: center;
}

.forgot-footer p {
  font-size: 12px;
  color: #bbb;
  margin: 0;
}

/* 响应式 */
@media (max-width: 900px) {
  .forgot-container {
    flex-direction: column;
  }

  .forgot-left {
    display: none;
  }

  .forgot-right {
    width: 100%;
    min-height: 100vh;
  }
}
</style>
