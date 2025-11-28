<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  NCard,
  NForm,
  NFormItem,
  NInput,
  NButton,
  NSpace,
  NGrid,
  NGridItem,
  NDescriptions,
  NDescriptionsItem,
  NTag,
  NDivider,
  useMessage,
} from "naive-ui";
import { useUserStore } from "@/stores/user";
import { updateProfile, changePassword } from "@/api/user";
import type { UpdateProfileDTO, ChangePasswordDTO } from "@/types";

const message = useMessage();
const userStore = useUserStore();

const loading = ref(false);
const formRef = ref();

const formModel = ref<UpdateProfileDTO>({
  realName: "",
  phone: "",
  email: "",
});

const rules = {
  realName: { required: true, message: "请输入真实姓名", trigger: "blur" },
};

// 修改密码相关
const passwordLoading = ref(false);
const passwordFormRef = ref();
const passwordForm = ref<ChangePasswordDTO>({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const passwordRules = {
  oldPassword: { required: true, message: "请输入原密码", trigger: "blur" },
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, message: "密码长度至少6位", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请确认新密码", trigger: "blur" },
    {
      validator: (_rule: any, value: string) => {
        if (value !== passwordForm.value.newPassword) {
          return new Error("两次输入的密码不一致");
        }
        return true;
      },
      trigger: "blur",
    },
  ],
};

onMounted(() => {
  if (userStore.userInfo) {
    formModel.value = {
      realName: userStore.userInfo.realName || "",
      phone: userStore.userInfo.phone || "",
      email: userStore.userInfo.email || "",
    };
  }
});

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    loading.value = true;
    await updateProfile(formModel.value);
    message.success("更新成功");
    // 刷新用户信息
    await userStore.fetchUserInfo();
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function handleReset() {
  if (userStore.userInfo) {
    formModel.value = {
      realName: userStore.userInfo.realName || "",
      phone: userStore.userInfo.phone || "",
      email: userStore.userInfo.email || "",
    };
  }
}

// 提交修改密码
async function handleChangePassword() {
  try {
    await passwordFormRef.value?.validate();
    passwordLoading.value = true;
    await changePassword({
      oldPassword: passwordForm.value.oldPassword,
      newPassword: passwordForm.value.newPassword,
      confirmPassword: passwordForm.value.confirmPassword,
    });
    message.success("密码修改成功");
    // 清空表单
    passwordForm.value = {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    };
  } catch (error: any) {
    console.error(error);
  } finally {
    passwordLoading.value = false;
  }
}

// 重置密码表单
function handlePasswordReset() {
  passwordForm.value = {
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  };
}
</script>

<template>
  <div class="profile-page">
    <!-- 账号信息卡片 -->
    <n-card title="账号信息" style="margin-bottom: 16px">
      <n-descriptions :column="2" label-placement="left">
        <n-descriptions-item label="用户名">
          {{ userStore.userInfo?.username || "-" }}
        </n-descriptions-item>
        <n-descriptions-item label="用户类型">
          <n-tag
            :type="userStore.userInfo?.userType === 'ADMIN' ? 'error' : 'info'"
          >
            {{ userStore.userInfo?.userType === "ADMIN" ? "管理员" : "教师" }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="账号状态">
          <n-tag
            :type="
              userStore.userInfo?.status === 'ACTIVE' ? 'success' : 'warning'
            "
          >
            {{ userStore.userInfo?.status === "ACTIVE" ? "正常" : "禁用" }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="创建时间">
          {{ userStore.userInfo?.createTime || "-" }}
        </n-descriptions-item>
      </n-descriptions>
    </n-card>

    <!-- 左右布局：修改个人信息 和 修改密码 -->
    <n-grid :x-gap="16" :cols="2">
      <!-- 左侧：修改个人信息 -->
      <n-grid-item>
        <n-card title="修改个人信息" class="form-card">
          <n-form
            ref="formRef"
            :model="formModel"
            :rules="rules"
            label-placement="left"
            label-width="80"
          >
            <n-form-item label="真实姓名" path="realName">
              <n-input
                v-model:value="formModel.realName"
                placeholder="请输入真实姓名"
              />
            </n-form-item>
            <n-form-item label="联系电话" path="phone">
              <n-input
                v-model:value="formModel.phone"
                placeholder="请输入联系电话"
              />
            </n-form-item>
            <n-form-item label="电子邮箱" path="email">
              <n-input
                v-model:value="formModel.email"
                placeholder="请输入电子邮箱"
              />
            </n-form-item>
            <n-form-item>
              <n-space>
                <n-button
                  type="primary"
                  :loading="loading"
                  @click="handleSubmit"
                >
                  保存修改
                </n-button>
                <n-button @click="handleReset">重置</n-button>
              </n-space>
            </n-form-item>
          </n-form>
        </n-card>
      </n-grid-item>

      <!-- 右侧：修改密码 -->
      <n-grid-item>
        <n-card title="修改密码" class="form-card">
          <n-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-placement="left"
            label-width="100"
          >
            <n-form-item label="原密码" path="oldPassword">
              <n-input
                v-model:value="passwordForm.oldPassword"
                type="password"
                show-password-on="click"
                placeholder="请输入原密码"
              />
            </n-form-item>
            <n-form-item label="新密码" path="newPassword">
              <n-input
                v-model:value="passwordForm.newPassword"
                type="password"
                show-password-on="click"
                placeholder="请输入新密码（至少6位）"
              />
            </n-form-item>
            <n-form-item label="确认新密码" path="confirmPassword">
              <n-input
                v-model:value="passwordForm.confirmPassword"
                type="password"
                show-password-on="click"
                placeholder="请再次输入新密码"
              />
            </n-form-item>
            <n-form-item>
              <n-space>
                <n-button
                  type="primary"
                  :loading="passwordLoading"
                  @click="handleChangePassword"
                >
                  确认修改
                </n-button>
                <n-button @click="handlePasswordReset">重置</n-button>
              </n-space>
            </n-form-item>
          </n-form>
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>

<style scoped>
.profile-page {
  max-width: 1000px;
}

.form-card {
  height: 100%;
}
</style>
