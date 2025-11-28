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
import type { Student, StudentDTO, Major, Clazz } from "@/types";
import {
  getStudentPage,
  addStudent,
  updateStudent,
  deleteStudents,
} from "@/api/student";
import { getAllMajors } from "@/api/major";
import { getAllClazzs } from "@/api/clazz";

const message = useMessage();

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("添加学生");
const isEdit = ref(false);

// 表格数据
const data = ref<Student[]>([]);
const total = ref(0);
const selectedRowKeys = ref<number[]>([]);

// 下拉选项
const majors = ref<Major[]>([]);
const clazzs = ref<Clazz[]>([]);

// 查询参数
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  studentNumber: "",
  name: "",
  majorId: null as number | null,
  classId: null as number | null,
});

// 表单数据
const formRef = ref();
const formModel = ref<StudentDTO>({
  studentNumber: "",
  name: "",
  gender: "MALE",
  phone: "",
  email: "",
  address: "",
  enrollmentDate: "",
  majorId: undefined,
  classId: undefined,
  status: "ACTIVE",
});

const genderOptions = [
  { label: "男", value: "MALE" },
  { label: "女", value: "FEMALE" },
];

const statusOptions = [
  { label: "在读", value: "ACTIVE" },
  { label: "休学", value: "INACTIVE" },
  { label: "毕业", value: "GRADUATED" },
  { label: "转学", value: "TRANSFERRED" },
];

const rules = {
  studentNumber: { required: true, message: "请输入学号", trigger: "blur" },
  name: { required: true, message: "请输入姓名", trigger: "blur" },
  gender: { required: true, message: "请选择性别", trigger: "change" },
  enrollmentDate: {
    required: true,
    message: "请选择入学日期",
    trigger: "change",
  },
};

const columns: DataTableColumns<Student> = [
  { type: "selection" },
  { title: "学号", key: "studentNumber", width: 120 },
  { title: "姓名", key: "name", width: 100 },
  {
    title: "性别",
    key: "gender",
    width: 80,
    render: (row) => (row.gender === "MALE" ? "男" : "女"),
  },
  { title: "电话", key: "phone", width: 130 },
  { title: "邮箱", key: "email", width: 180 },
  {
    title: "状态",
    key: "status",
    width: 80,
    render: (row) => {
      const statusMap: Record<
        string,
        { label: string; type: "success" | "warning" | "info" | "error" }
      > = {
        ACTIVE: { label: "在读", type: "success" },
        INACTIVE: { label: "休学", type: "warning" },
        GRADUATED: { label: "毕业", type: "info" },
        TRANSFERRED: { label: "转学", type: "error" },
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
  { title: "入学日期", key: "enrollmentDate", width: 120 },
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
                default: () => "确定删除该学生吗？",
              }
            ),
          ],
        }
      );
    },
  },
];

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const res = await getStudentPage(queryParams);
    data.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

// 加载下拉选项
async function loadOptions() {
  try {
    const [majorRes, clazzRes] = await Promise.all([
      getAllMajors(),
      getAllClazzs(),
    ]);
    majors.value = majorRes.data?.records || [];
    clazzs.value = clazzRes.data?.records || [];
  } catch (error) {
    console.error(error);
  }
}

// 搜索
function handleSearch() {
  queryParams.page = 1;
  loadData();
}

// 重置
function handleReset() {
  queryParams.studentNumber = "";
  queryParams.name = "";
  queryParams.majorId = null;
  queryParams.classId = null;
  queryParams.page = 1;
  loadData();
}

// 分页变化
function handlePageChange(page: number) {
  queryParams.page = page;
  loadData();
}

function handlePageSizeChange(pageSize: number) {
  queryParams.pageSize = pageSize;
  queryParams.page = 1;
  loadData();
}

// 选择变化
function handleSelectionChange(keys: number[]) {
  selectedRowKeys.value = keys;
}

// 打开新增弹窗
function handleAdd() {
  isEdit.value = false;
  modalTitle.value = "添加学生";
  formModel.value = {
    studentNumber: "",
    name: "",
    gender: "MALE",
    phone: "",
    email: "",
    address: "",
    enrollmentDate: null as any,
    majorId: undefined,
    classId: undefined,
    status: "ACTIVE",
  };
  showModal.value = true;
}

// 打开编辑弹窗
function handleEdit(row: Student) {
  isEdit.value = true;
  modalTitle.value = "编辑学生";
  formModel.value = { ...row };
  showModal.value = true;
}

// 提交表单
async function handleSubmit() {
  try {
    await formRef.value?.validate();
    if (isEdit.value) {
      await updateStudent(formModel.value);
      message.success("更新成功");
    } else {
      await addStudent(formModel.value);
      message.success("添加成功");
    }
    showModal.value = false;
    loadData();
  } catch (error) {
    console.error(error);
  }
}

// 删除
async function handleDelete(ids: number[]) {
  try {
    await deleteStudents(ids);
    message.success("删除成功");
    selectedRowKeys.value = [];
    loadData();
  } catch (error) {
    console.error(error);
  }
}

// 批量删除
function handleBatchDelete() {
  if (selectedRowKeys.value.length === 0) {
    message.warning("请选择要删除的数据");
    return;
  }
  handleDelete(selectedRowKeys.value);
}

onMounted(() => {
  loadData();
  loadOptions();
});
</script>

<template>
  <div class="page-container">
    <n-card title="学生管理" class="search-card">
      <n-space wrap>
        <n-input
          v-model:value="queryParams.studentNumber"
          placeholder="学号"
          clearable
          style="width: 150px"
        />
        <n-input
          v-model:value="queryParams.name"
          placeholder="姓名"
          clearable
          style="width: 150px"
        />
        <n-select
          v-model:value="queryParams.majorId"
          placeholder="选择专业"
          clearable
          :options="majors.map((m) => ({ label: m.name, value: m.id }))"
          style="width: 180px"
        />
        <n-select
          v-model:value="queryParams.classId"
          placeholder="选择班级"
          clearable
          :options="clazzs.map((c) => ({ label: c.name, value: c.id }))"
          style="width: 200px"
        />
        <n-button type="primary" @click="handleSearch">搜索</n-button>
        <n-button @click="handleReset">重置</n-button>
      </n-space>
    </n-card>

    <n-card class="table-card">
      <template #header>
        <n-space>
          <n-button type="primary" @click="handleAdd">添加学生</n-button>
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
        :row-key="(row: Student) => row.id"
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
        :scroll-x="1200"
      />
    </n-card>

    <!-- 新增/编辑弹窗 -->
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
        <n-form-item label="学号" path="studentNumber">
          <n-input
            v-model:value="formModel.studentNumber"
            placeholder="请输入学号"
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
        <n-form-item label="地址" path="address">
          <n-input v-model:value="formModel.address" placeholder="请输入地址" />
        </n-form-item>
        <n-form-item label="入学日期" path="enrollmentDate">
          <n-date-picker
            v-model:formatted-value="formModel.enrollmentDate"
            type="date"
            value-format="yyyy-MM-dd"
            style="width: 100%"
          />
        </n-form-item>
        <n-form-item label="专业" path="majorId">
          <n-select
            v-model:value="formModel.majorId"
            placeholder="选择专业"
            clearable
            :options="majors.map((m) => ({ label: m.name, value: m.id }))"
          />
        </n-form-item>
        <n-form-item label="班级" path="classId">
          <n-select
            v-model:value="formModel.classId"
            placeholder="选择班级"
            clearable
            :options="clazzs.map((c) => ({ label: c.name, value: c.id }))"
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
