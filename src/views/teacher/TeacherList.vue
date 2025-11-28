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
  NDatePicker,
  NPopconfirm,
  NTag,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import type { Teacher, TeacherDTO } from "@/types";
import {
  getTeacherPage,
  addTeacher,
  updateTeacher,
  deleteTeachers,
} from "@/api/teacher";

const message = useMessage();

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("添加教师");
const isEdit = ref(false);

const data = ref<Teacher[]>([]);
const total = ref(0);
const selectedRowKeys = ref<number[]>([]);

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  employeeNumber: "",
  name: "",
  department: "",
});

const formRef = ref();
const formModel = ref<TeacherDTO>({
  employeeNumber: "",
  name: "",
  gender: "MALE",
  phone: "",
  email: "",
  department: "",
  title: "",
  hireDate: "",
  status: "ACTIVE",
});

const genderOptions = [
  { label: "男", value: "MALE" },
  { label: "女", value: "FEMALE" },
];

const statusOptions = [
  { label: "在职", value: "ACTIVE" },
  { label: "离职", value: "INACTIVE" },
  { label: "退休", value: "RETIRED" },
];

const rules = {
  employeeNumber: { required: true, message: "请输入工号", trigger: "blur" },
  name: { required: true, message: "请输入姓名", trigger: "blur" },
  gender: { required: true, message: "请选择性别", trigger: "change" },
  hireDate: { required: true, message: "请选择入职日期", trigger: "change" },
};

const columns: DataTableColumns<Teacher> = [
  { type: "selection" },
  { title: "工号", key: "employeeNumber", width: 100 },
  { title: "姓名", key: "name", width: 100 },
  {
    title: "性别",
    key: "gender",
    width: 80,
    render: (row) => (row.gender === "MALE" ? "男" : "女"),
  },
  { title: "电话", key: "phone", width: 130 },
  { title: "邮箱", key: "email", width: 180 },
  { title: "部门", key: "department", width: 120 },
  { title: "职称", key: "title", width: 100 },
  {
    title: "状态",
    key: "status",
    width: 80,
    render: (row) => {
      const statusMap: Record<
        string,
        { label: string; type: "success" | "warning" | "info" }
      > = {
        ACTIVE: { label: "在职", type: "success" },
        INACTIVE: { label: "离职", type: "warning" },
        RETIRED: { label: "退休", type: "info" },
      };
      const status = statusMap[row.status] || {
        label: row.status,
        type: "info",
      };
      return h(
        NTag,
        { type: status.type, size: "small" },
        { default: () => status.label }
      );
    },
  },
  { title: "入职日期", key: "hireDate", width: 120 },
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
                default: () => "确定删除该教师吗？",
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
    const res = await getTeacherPage(queryParams);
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
  queryParams.employeeNumber = "";
  queryParams.name = "";
  queryParams.department = "";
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
  modalTitle.value = "添加教师";
  formModel.value = {
    employeeNumber: "",
    name: "",
    gender: "MALE",
    phone: "",
    email: "",
    department: "",
    title: "",
    hireDate: null as any,
    status: "ACTIVE",
  };
  showModal.value = true;
}

function handleEdit(row: Teacher) {
  isEdit.value = true;
  modalTitle.value = "编辑教师";
  formModel.value = { ...row };
  showModal.value = true;
}

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    if (isEdit.value) {
      await updateTeacher(formModel.value);
      message.success("更新成功");
    } else {
      await addTeacher(formModel.value);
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
    await deleteTeachers(ids);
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
    <n-card title="教师管理" class="search-card">
      <n-space wrap>
        <n-input
          v-model:value="queryParams.employeeNumber"
          placeholder="工号"
          clearable
          style="width: 150px"
        />
        <n-input
          v-model:value="queryParams.name"
          placeholder="姓名"
          clearable
          style="width: 150px"
        />
        <n-input
          v-model:value="queryParams.department"
          placeholder="部门"
          clearable
          style="width: 150px"
        />
        <n-button type="primary" @click="handleSearch">搜索</n-button>
        <n-button @click="handleReset">重置</n-button>
      </n-space>
    </n-card>

    <n-card class="table-card">
      <template #header>
        <n-space>
          <n-button type="primary" @click="handleAdd">添加教师</n-button>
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
        :row-key="(row: Teacher) => row.id"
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
        :scroll-x="1300"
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
        <n-form-item label="工号" path="employeeNumber">
          <n-input
            v-model:value="formModel.employeeNumber"
            placeholder="请输入工号"
          />
        </n-form-item>
        <n-form-item label="姓名" path="name">
          <n-input v-model:value="formModel.name" placeholder="请输入姓名" />
        </n-form-item>
        <n-form-item label="性别" path="gender">
          <n-select v-model:value="formModel.gender" :options="genderOptions" />
        </n-form-item>
        <n-form-item label="电话" path="phone">
          <n-input v-model:value="formModel.phone" placeholder="请输入电话" />
        </n-form-item>
        <n-form-item label="邮箱" path="email">
          <n-input v-model:value="formModel.email" placeholder="请输入邮箱" />
        </n-form-item>
        <n-form-item label="部门" path="department">
          <n-input
            v-model:value="formModel.department"
            placeholder="请输入部门"
          />
        </n-form-item>
        <n-form-item label="职称" path="title">
          <n-input v-model:value="formModel.title" placeholder="请输入职称" />
        </n-form-item>
        <n-form-item label="入职日期" path="hireDate">
          <n-date-picker
            v-model:formatted-value="formModel.hireDate"
            type="date"
            value-format="yyyy-MM-dd"
            style="width: 100%"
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
