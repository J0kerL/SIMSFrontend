<script setup lang="ts">
import { ref, reactive, onMounted, h, computed } from "vue";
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
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import type { Clazz, ClazzDTO, Major } from "@/types";
import { getClazzPage, addClazz, updateClazz, deleteClazzs } from "@/api/clazz";
import { getAllMajors } from "@/api/major";

const message = useMessage();

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("添加班级");
const isEdit = ref(false);

const data = ref<Clazz[]>([]);
const total = ref(0);
const selectedRowKeys = ref<number[]>([]);
const majors = ref<Major[]>([]);

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  name: "",
  majorId: null as number | null,
  grade: "",
});

const formRef = ref();
const formModel = ref<ClazzDTO>({
  name: "",
  majorId: 0,
  grade: "",
  advisor: "",
});

const rules = {
  name: { required: true, message: "请输入班级名称", trigger: "blur" },
  majorId: {
    required: true,
    type: "number",
    message: "请选择专业",
    trigger: "change",
  },
  grade: { required: true, message: "请输入年级", trigger: "blur" },
};

// 生成年级选项
const gradeOptions = computed(() => {
  const currentYear = new Date().getFullYear();
  const options = [];
  for (let i = currentYear - 5; i <= currentYear + 1; i++) {
    options.push({ label: `${i}级`, value: String(i) });
  }
  return options;
});

const columns: DataTableColumns<Clazz> = [
  { type: "selection" },
  { title: "班级名称", key: "name", width: 250 },
  {
    title: "所属专业",
    key: "majorId",
    width: 180,
    render: (row) => {
      const major = majors.value.find((m) => m.id === row.majorId);
      return major?.name || "-";
    },
  },
  { title: "年级", key: "grade", width: 100 },
  { title: "辅导员", key: "advisor", width: 100 },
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
                default: () => "确定删除该班级吗？",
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
    const res = await getClazzPage(queryParams);
    data.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

async function loadMajors() {
  try {
    const res = await getAllMajors();
    majors.value = res.data?.records || [];
  } catch (error) {
    console.error(error);
  }
}

function handleSearch() {
  queryParams.page = 1;
  loadData();
}

function handleReset() {
  queryParams.name = "";
  queryParams.majorId = null;
  queryParams.grade = "";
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
  modalTitle.value = "添加班级";
  formModel.value = {
    name: "",
    majorId: 0,
    grade: "",
    advisor: "",
  };
  showModal.value = true;
}

function handleEdit(row: Clazz) {
  isEdit.value = true;
  modalTitle.value = "编辑班级";
  formModel.value = { ...row };
  showModal.value = true;
}

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    if (isEdit.value) {
      await updateClazz(formModel.value);
      message.success("更新成功");
    } else {
      await addClazz(formModel.value);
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
    await deleteClazzs(ids);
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
  loadMajors();
  loadData();
});
</script>

<template>
  <div class="page-container">
    <n-card title="班级管理" class="search-card">
      <n-space wrap>
        <n-input
          v-model:value="queryParams.name"
          placeholder="班级名称"
          clearable
          style="width: 200px"
        />
        <n-select
          v-model:value="queryParams.majorId"
          placeholder="选择专业"
          clearable
          :options="majors.map((m) => ({ label: m.name, value: m.id }))"
          style="width: 180px"
        />
        <n-select
          v-model:value="queryParams.grade"
          placeholder="选择年级"
          clearable
          :options="gradeOptions"
          style="width: 120px"
        />
        <n-button type="primary" @click="handleSearch">搜索</n-button>
        <n-button @click="handleReset">重置</n-button>
      </n-space>
    </n-card>

    <n-card class="table-card">
      <template #header>
        <n-space>
          <n-button type="primary" @click="handleAdd">添加班级</n-button>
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
        :row-key="(row: Clazz) => row.id"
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
        <n-form-item label="班级名称" path="name">
          <n-input
            v-model:value="formModel.name"
            placeholder="请输入班级名称"
          />
        </n-form-item>
        <n-form-item label="所属专业" path="majorId">
          <n-select
            v-model:value="formModel.majorId"
            placeholder="请选择专业"
            :options="majors.map((m) => ({ label: m.name, value: m.id }))"
          />
        </n-form-item>
        <n-form-item label="年级" path="grade">
          <n-select
            v-model:value="formModel.grade"
            placeholder="请选择年级"
            :options="gradeOptions"
          />
        </n-form-item>
        <n-form-item label="辅导员" path="advisor">
          <n-input
            v-model:value="formModel.advisor"
            placeholder="请输入辅导员姓名"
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
