<script setup lang="ts">
import { ref, reactive, onMounted, h } from "vue";
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NSelect,
  NModal,
  NForm,
  NFormItem,
  NPopconfirm,
  NTag,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import type { User, UserDTO } from "@/types";
import { getUserPage, addUser, updateUser, deleteUsers } from "@/api/user";

const message = useMessage();

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("添加用户");
const isEdit = ref(false);

const data = ref<User[]>([]);
const total = ref(0);
const selectedRowKeys = ref<number[]>([]);

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  username: "",
  realName: "",
  userType: "",
});

const formRef = ref();
const formModel = ref<UserDTO>({
  username: "",
  password: "",
  realName: "",
  phone: "",
  email: "",
  userType: "TEACHER",
  status: "ACTIVE",
});

const userTypeOptions = [
  { label: "管理员", value: "ADMIN" },
  { label: "教师", value: "TEACHER" },
];

const statusOptions = [
  { label: "正常", value: "ACTIVE" },
  { label: "禁用", value: "INACTIVE" },
];

const rules = {
  username: { required: true, message: "请输入用户名", trigger: "blur" },
  password: { required: true, message: "请输入密码", trigger: "blur" },
  userType: { required: true, message: "请选择用户类型", trigger: "change" },
};

const columns: DataTableColumns<User> = [
  { type: "selection" },
  { title: "用户名", key: "username", width: 120 },
  { title: "真实姓名", key: "realName", width: 100 },
  { title: "电话", key: "phone", width: 130 },
  { title: "邮箱", key: "email", width: 180 },
  {
    title: "用户类型",
    key: "userType",
    width: 100,
    render: (row) => {
      const type = row.userType === "ADMIN" ? "管理员" : "教师";
      const tagType = row.userType === "ADMIN" ? "error" : "info";
      return h(NTag, { type: tagType, size: "small" }, { default: () => type });
    },
  },
  {
    title: "状态",
    key: "status",
    width: 80,
    render: (row) => {
      const status = row.status === "ACTIVE" ? "正常" : "禁用";
      const type = row.status === "ACTIVE" ? "success" : "warning";
      return h(NTag, { type, size: "small" }, { default: () => status });
    },
  },
  { title: "创建时间", key: "createTime", width: 180 },
  {
    title: "操作",
    key: "actions",
    width: 150,
    fixed: "right",
    render: (row) => {
      return h(
        NSpace,
        {},
        {
          default: () => [
            h(
              NButton,
              { size: "small", onClick: () => handleEdit(row) },
              { default: () => "编辑" }
            ),
            h(
              NPopconfirm,
              { onPositiveClick: () => handleDelete([row.id]) },
              {
                trigger: () =>
                  h(
                    NButton,
                    { size: "small", type: "error" },
                    { default: () => "删除" }
                  ),
                default: () => "确定删除该用户吗？",
              }
            ),
          ],
        }
      );
    },
  },
];

async function loadData() {
  loading.value = true;
  try {
    const res = await getUserPage(queryParams);
    data.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  queryParams.page = 1;
  loadData();
}

function handleReset() {
  queryParams.username = "";
  queryParams.realName = "";
  queryParams.userType = "";
  queryParams.page = 1;
  loadData();
}

function handlePageChange(page: number) {
  queryParams.page = page;
  loadData();
}

function handlePageSizeChange(pageSize: number) {
  queryParams.pageSize = pageSize;
  queryParams.page = 1;
  loadData();
}

function handleSelectionChange(keys: number[]) {
  selectedRowKeys.value = keys;
}

function handleAdd() {
  isEdit.value = false;
  modalTitle.value = "添加用户";
  formModel.value = {
    username: "",
    password: "",
    realName: "",
    phone: "",
    email: "",
    userType: "TEACHER",
    status: "ACTIVE",
  };
  showModal.value = true;
}

function handleEdit(row: User) {
  isEdit.value = true;
  modalTitle.value = "编辑用户";
  formModel.value = {
    ...row,
    password: "", // 编辑时不显示密码
  };
  showModal.value = true;
}

async function handleSubmit() {
  try {
    // 编辑模式下密码非必填
    if (isEdit.value) {
      const editRules = { ...rules, password: { required: false } };
      await formRef.value?.validate(undefined, (rule: any) => {
        return rule.key !== "password" || formModel.value.password;
      });
      await updateUser(formModel.value);
      message.success("更新成功");
    } else {
      await formRef.value?.validate();
      await addUser(formModel.value);
      message.success("添加成功");
    }
    showModal.value = false;
    loadData();
  } catch (error) {
    console.error(error);
  }
}

async function handleDelete(ids: number[]) {
  try {
    await deleteUsers(ids);
    message.success("删除成功");
    selectedRowKeys.value = [];
    loadData();
  } catch (error) {
    console.error(error);
  }
}

function handleBatchDelete() {
  if (selectedRowKeys.value.length === 0) {
    message.warning("请选择要删除的数据");
    return;
  }
  handleDelete(selectedRowKeys.value);
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="page-container">
    <n-card title="用户管理" class="search-card">
      <n-space wrap>
        <n-input
          v-model:value="queryParams.username"
          placeholder="用户名"
          clearable
          style="width: 150px"
        />
        <n-input
          v-model:value="queryParams.realName"
          placeholder="真实姓名"
          clearable
          style="width: 150px"
        />
        <n-select
          v-model:value="queryParams.userType"
          placeholder="用户类型"
          clearable
          :options="userTypeOptions"
          style="width: 120px"
        />
        <n-button type="primary" @click="handleSearch">搜索</n-button>
        <n-button @click="handleReset">重置</n-button>
      </n-space>
    </n-card>

    <n-card class="table-card">
      <template #header>
        <n-space>
          <n-button type="primary" @click="handleAdd">添加用户</n-button>
          <n-popconfirm @positive-click="handleBatchDelete">
            <template #trigger>
              <n-button type="error" :disabled="selectedRowKeys.length === 0"
                >批量删除</n-button
              >
            </template>
            确定删除选中的 {{ selectedRowKeys.length }} 条数据吗？
          </n-popconfirm>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="data"
        :loading="loading"
        :row-key="(row: User) => row.id"
        :checked-row-keys="selectedRowKeys"
        @update:checked-row-keys="handleSelectionChange"
        :pagination="{
          page: queryParams.page,
          pageSize: queryParams.pageSize,
          itemCount: total,
          showSizePicker: true,
          pageSizes: [10, 20, 50],
          onChange: handlePageChange,
          onUpdatePageSize: handlePageSizeChange,
        }"
        :scroll-x="1100"
      />
    </n-card>

    <n-modal
      v-model:show="showModal"
      :title="modalTitle"
      preset="card"
      style="width: 600px"
    >
      <n-form
        ref="formRef"
        :model="formModel"
        :rules="rules"
        label-placement="left"
        label-width="80"
      >
        <n-form-item label="用户名" path="username">
          <n-input
            v-model:value="formModel.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </n-form-item>
        <n-form-item label="密码" path="password">
          <n-input
            v-model:value="formModel.password"
            type="password"
            show-password-on="click"
            :placeholder="isEdit ? '留空则不修改密码' : '请输入密码'"
          />
        </n-form-item>
        <n-form-item label="真实姓名" path="realName">
          <n-input
            v-model:value="formModel.realName"
            placeholder="请输入真实姓名"
          />
        </n-form-item>
        <n-form-item label="电话" path="phone">
          <n-input v-model:value="formModel.phone" placeholder="请输入电话" />
        </n-form-item>
        <n-form-item label="邮箱" path="email">
          <n-input v-model:value="formModel.email" placeholder="请输入邮箱" />
        </n-form-item>
        <n-form-item label="用户类型" path="userType">
          <n-select
            v-model:value="formModel.userType"
            :options="userTypeOptions"
          />
        </n-form-item>
        <n-form-item label="状态" path="status">
          <n-select v-model:value="formModel.status" :options="statusOptions" />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-space justify="end">
          <n-button @click="showModal = false">取消</n-button>
          <n-button type="primary" @click="handleSubmit">确定</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.page-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card {
  margin-bottom: 0;
}

.table-card {
  flex: 1;
}
</style>
