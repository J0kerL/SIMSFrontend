<script setup lang="ts">
import { ref, reactive, onMounted, h } from "vue";
import {
  NCard,
  NDataTable,
  NButton,
  NSpace,
  NInput,
  NSelect,
  NInputNumber,
  NModal,
  NForm,
  NFormItem,
  NDatePicker,
  NPopconfirm,
  NTag,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import type { Score, ScoreDTO, Student, Course } from "@/types";
import { getScorePage, addScore, updateScore, deleteScores } from "@/api/score";
import { getStudentPage } from "@/api/student";
import { getCoursePage } from "@/api/course";

const message = useMessage();

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("添加成绩");
const isEdit = ref(false);

const data = ref<Score[]>([]);
const total = ref(0);
const selectedRowKeys = ref<number[]>([]);

// 下拉选项数据
const students = ref<Student[]>([]);
const courses = ref<Course[]>([]);

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  studentId: null as number | null,
  courseId: null as number | null,
  semester: "",
});

const formRef = ref();
const formModel = ref<ScoreDTO>({
  studentId: 0,
  courseId: 0,
  score: 0,
  grade: "",
  semester: "",
  examDate: "",
});

const gradeOptions = [
  { label: "A+", value: "A+" },
  { label: "A", value: "A" },
  { label: "B+", value: "B+" },
  { label: "B", value: "B" },
  { label: "C+", value: "C+" },
  { label: "C", value: "C" },
  { label: "D", value: "D" },
  { label: "F", value: "F" },
];

const semesterOptions = [
  { label: "2024-2025学年第一学期", value: "2024-2025-1" },
  { label: "2024-2025学年第二学期", value: "2024-2025-2" },
  { label: "2025-2026学年第一学期", value: "2025-2026-1" },
  { label: "2025-2026学年第二学期", value: "2025-2026-2" },
];

const rules = {
  studentId: {
    required: true,
    type: "number",
    message: "请选择学生",
    trigger: "change",
  },
  courseId: {
    required: true,
    type: "number",
    message: "请选择课程",
    trigger: "change",
  },
  score: {
    required: true,
    type: "number",
    message: "请输入分数",
    trigger: "blur",
  },
  semester: { required: true, message: "请选择学期", trigger: "change" },
};

const columns: DataTableColumns<Score> = [
  { type: "selection" },
  {
    title: "学生",
    key: "studentId",
    width: 120,
    render: (row) => {
      const student = students.value.find((s) => s.id === row.studentId);
      return student?.name || "-";
    },
  },
  {
    title: "课程",
    key: "courseId",
    width: 150,
    render: (row) => {
      const course = courses.value.find((c) => c.id === row.courseId);
      return course?.name || "-";
    },
  },
  {
    title: "分数",
    key: "score",
    width: 80,
    render: (row) => {
      const score = row.score;
      let type: "success" | "warning" | "error" | "info" = "info";
      if (score >= 90) type = "success";
      else if (score >= 60) type = "warning";
      else type = "error";
      return h(NTag, { type, size: "small" }, { default: () => score });
    },
  },
  { title: "等级", key: "grade", width: 80 },
  { title: "学期", key: "semester", width: 180 },
  { title: "考试日期", key: "examDate", width: 120 },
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
                default: () => "确定删除该成绩记录吗？",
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
    const res = await getScorePage(queryParams);
    data.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

async function loadOptions() {
  try {
    const [studentRes, courseRes] = await Promise.all([
      getStudentPage({ page: 1, pageSize: 1000 }),
      getCoursePage({ page: 1, pageSize: 1000 }),
    ]);
    students.value = studentRes.data?.records || [];
    courses.value = courseRes.data?.records || [];
  } catch (error) {
    console.error(error);
  }
}

function handleSearch() {
  queryParams.page = 1;
  loadData();
}

function handleReset() {
  queryParams.studentId = null;
  queryParams.courseId = null;
  queryParams.semester = "";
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
  modalTitle.value = "添加成绩";
  formModel.value = {
    studentId: null as any,
    courseId: null as any,
    score: null as any,
    grade: "",
    semester: "",
    examDate: null as any,
  };
  showModal.value = true;
}

function handleEdit(row: Score) {
  isEdit.value = true;
  modalTitle.value = "编辑成绩";
  formModel.value = { ...row };
  showModal.value = true;
}

// 根据分数自动计算等级
function calculateGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 85) return "B+";
  if (score >= 80) return "B";
  if (score >= 75) return "C+";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function handleScoreChange(value: number | null) {
  if (value !== null) {
    formModel.value.grade = calculateGrade(value);
  }
}

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    if (isEdit.value) {
      await updateScore(formModel.value);
      message.success("更新成功");
    } else {
      await addScore(formModel.value);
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
    await deleteScores(ids);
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
  loadOptions();
  loadData();
});
</script>

<template>
  <div class="page-container">
    <n-card title="成绩管理" class="search-card">
      <n-space wrap>
        <n-select
          v-model:value="queryParams.studentId"
          placeholder="选择学生"
          clearable
          filterable
          :options="
            students.map((s) => ({
              label: `${s.name} (${s.studentNumber})`,
              value: s.id,
            }))
          "
          style="width: 200px"
        />
        <n-select
          v-model:value="queryParams.courseId"
          placeholder="选择课程"
          clearable
          filterable
          :options="courses.map((c) => ({ label: c.name, value: c.id }))"
          style="width: 180px"
        />
        <n-select
          v-model:value="queryParams.semester"
          placeholder="选择学期"
          clearable
          :options="semesterOptions"
          style="width: 200px"
        />
        <n-button type="primary" @click="handleSearch">搜索</n-button>
        <n-button @click="handleReset">重置</n-button>
      </n-space>
    </n-card>

    <n-card class="table-card">
      <template #header>
        <n-space>
          <n-button type="primary" @click="handleAdd">添加成绩</n-button>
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
        :row-key="(row: Score) => row.id"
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
        <n-form-item label="学生" path="studentId">
          <n-select
            v-model:value="formModel.studentId"
            placeholder="请选择学生"
            filterable
            :options="
              students.map((s) => ({
                label: `${s.name} (${s.studentNumber})`,
                value: s.id,
              }))
            "
          />
        </n-form-item>
        <n-form-item label="课程" path="courseId">
          <n-select
            v-model:value="formModel.courseId"
            placeholder="请选择课程"
            filterable
            :options="courses.map((c) => ({ label: c.name, value: c.id }))"
          />
        </n-form-item>
        <n-form-item label="分数" path="score">
          <n-input-number
            v-model:value="formModel.score"
            :min="0"
            :max="100"
            :precision="2"
            @update:value="handleScoreChange"
            style="width: 100%"
          />
        </n-form-item>
        <n-form-item label="等级" path="grade">
          <n-select v-model:value="formModel.grade" :options="gradeOptions" />
        </n-form-item>
        <n-form-item label="学期" path="semester">
          <n-select
            v-model:value="formModel.semester"
            :options="semesterOptions"
          />
        </n-form-item>
        <n-form-item label="考试日期" path="examDate">
          <n-date-picker
            v-model:formatted-value="formModel.examDate"
            type="date"
            value-format="yyyy-MM-dd"
            style="width: 100%"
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
