<script setup lang="ts">
import { ref, reactive, onMounted, h } from "vue";
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NInputNumber,
  NModal,
  NForm,
  NFormItem,
  NPopconfirm,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import type { Course, CourseDTO } from "@/types";
import {
  getCoursePage,
  addCourse,
  updateCourse,
  deleteCourses,
} from "@/api/course";

const message = useMessage();

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("添加课程");
const isEdit = ref(false);

const data = ref<Course[]>([]);
const total = ref(0);
const selectedRowKeys = ref<number[]>([]);

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  code: "",
  name: "",
  teacher: "",
});

const formRef = ref();
const formModel = ref<CourseDTO>({
  code: "",
  name: "",
  credit: 0,
  hours: 0,
  description: "",
  teacher: "",
});

const rules = {
  code: { required: true, message: "请输入课程代码", trigger: "blur" },
  name: { required: true, message: "请输入课程名称", trigger: "blur" },
  credit: {
    required: true,
    type: "number",
    message: "请输入学分",
    trigger: "blur",
  },
  hours: {
    required: true,
    type: "number",
    message: "请输入学时",
    trigger: "blur",
  },
};

const columns: DataTableColumns<Course> = [
  { type: "selection" },
  { title: "课程代码", key: "code", width: 120 },
  { title: "课程名称", key: "name", width: 150 },
  { title: "学分", key: "credit", width: 80 },
  { title: "学时", key: "hours", width: 80 },
  { title: "授课教师", key: "teacher", width: 100 },
  { title: "课程描述", key: "description", ellipsis: { tooltip: true } },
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
                default: () => "确定删除该课程吗？",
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
    const res = await getCoursePage(queryParams);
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
  queryParams.code = "";
  queryParams.name = "";
  queryParams.teacher = "";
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
  modalTitle.value = "添加课程";
  formModel.value = {
    code: "",
    name: "",
    credit: 0,
    hours: 0,
    description: "",
    teacher: "",
  };
  showModal.value = true;
}

function handleEdit(row: Course) {
  isEdit.value = true;
  modalTitle.value = "编辑课程";
  formModel.value = { ...row };
  showModal.value = true;
}

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    if (isEdit.value) {
      await updateCourse(formModel.value);
      message.success("更新成功");
    } else {
      await addCourse(formModel.value);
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
    await deleteCourses(ids);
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
    <n-card title="课程管理" class="search-card">
      <n-space wrap>
        <n-input
          v-model:value="queryParams.code"
          placeholder="课程代码"
          clearable
          style="width: 150px"
        />
        <n-input
          v-model:value="queryParams.name"
          placeholder="课程名称"
          clearable
          style="width: 150px"
        />
        <n-input
          v-model:value="queryParams.teacher"
          placeholder="授课教师"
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
          <n-button type="primary" @click="handleAdd">添加课程</n-button>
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
        :row-key="(row: Course) => row.id"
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
        :scroll-x="1000"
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
        <n-form-item label="课程代码" path="code">
          <n-input
            v-model:value="formModel.code"
            placeholder="请输入课程代码"
          />
        </n-form-item>
        <n-form-item label="课程名称" path="name">
          <n-input
            v-model:value="formModel.name"
            placeholder="请输入课程名称"
          />
        </n-form-item>
        <n-form-item label="学分" path="credit">
          <n-input-number
            v-model:value="formModel.credit"
            :min="0"
            :max="10"
            :precision="1"
            style="width: 100%"
          />
        </n-form-item>
        <n-form-item label="学时" path="hours">
          <n-input-number
            v-model:value="formModel.hours"
            :min="0"
            style="width: 100%"
          />
        </n-form-item>
        <n-form-item label="授课教师" path="teacher">
          <n-input
            v-model:value="formModel.teacher"
            placeholder="请输入授课教师"
          />
        </n-form-item>
        <n-form-item label="课程描述" path="description">
          <n-input
            v-model:value="formModel.description"
            type="textarea"
            placeholder="请输入课程描述"
            :rows="3"
          />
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
