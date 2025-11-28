<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import {
  NGrid,
  NGridItem,
  NCard,
  NStatistic,
  NIcon,
  NSpace,
  NSpin,
} from "naive-ui";
import {
  PeopleOutline,
  SchoolOutline,
  BookOutline,
  LibraryOutline,
  AlbumsOutline,
  TrophyOutline,
} from "@vicons/ionicons5";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart, BarChart, LineChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from "echarts/components";
import { useUserStore } from "@/stores/user";
import { getStudentPage } from "@/api/student";
import { getTeacherPage } from "@/api/teacher";
import { getCoursePage } from "@/api/course";
import { getMajorPage } from "@/api/major";
import { getClazzPage } from "@/api/clazz";
import { getScorePage } from "@/api/score";

// 注册ECharts组件
use([
  CanvasRenderer,
  PieChart,
  BarChart,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

const userStore = useUserStore();
const loading = ref(true);

const stats = ref({
  students: 0,
  teachers: 0,
  courses: 0,
  majors: 0,
  classes: 0,
  scores: 0,
});

const statItems = [
  { key: "students", label: "学生总数", icon: PeopleOutline, color: "#18a058" },
  { key: "teachers", label: "教师总数", icon: SchoolOutline, color: "#2080f0" },
  { key: "courses", label: "课程总数", icon: BookOutline, color: "#f0a020" },
  { key: "majors", label: "专业总数", icon: LibraryOutline, color: "#d03050" },
  { key: "classes", label: "班级总数", icon: AlbumsOutline, color: "#8a2be2" },
  { key: "scores", label: "成绩记录", icon: TrophyOutline, color: "#00ced1" },
];

// 饼图配置 - 数据分布
const pieOption = computed(() => ({
  title: {
    text: "数据分布概览",
    left: "center",
    textStyle: {
      fontSize: 16,
      fontWeight: 600,
    },
  },
  tooltip: {
    trigger: "item",
    formatter: "{b}: {c} ({d}%)",
  },
  legend: {
    orient: "horizontal",
    bottom: "5%",
    left: "center",
  },
  series: [
    {
      name: "数据分布",
      type: "pie",
      radius: ["40%", "70%"],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: "#fff",
        borderWidth: 2,
      },
      label: {
        show: false,
        position: "center",
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 18,
          fontWeight: "bold",
        },
      },
      labelLine: {
        show: false,
      },
      data: [
        {
          value: stats.value.students,
          name: "学生",
          itemStyle: { color: "#18a058" },
        },
        {
          value: stats.value.teachers,
          name: "教师",
          itemStyle: { color: "#2080f0" },
        },
        {
          value: stats.value.courses,
          name: "课程",
          itemStyle: { color: "#f0a020" },
        },
        {
          value: stats.value.majors,
          name: "专业",
          itemStyle: { color: "#d03050" },
        },
        {
          value: stats.value.classes,
          name: "班级",
          itemStyle: { color: "#8a2be2" },
        },
      ],
    },
  ],
}));

// 柱状图配置 - 各模块数量统计
const barOption = computed(() => ({
  title: {
    text: "各模块数据统计",
    left: "center",
    textStyle: {
      fontSize: 16,
      fontWeight: 600,
    },
  },
  tooltip: {
    trigger: "axis",
    axisPointer: {
      type: "shadow",
    },
  },
  grid: {
    left: "3%",
    right: "4%",
    bottom: "8%",
    top: "18%",
    containLabel: true,
  },
  xAxis: {
    type: "category",
    data: ["学生", "教师", "课程", "专业", "班级", "成绩"],
    axisLabel: {
      color: "#666",
    },
  },
  yAxis: {
    type: "value",
    axisLabel: {
      color: "#666",
    },
  },
  series: [
    {
      name: "数量",
      type: "bar",
      barWidth: "50%",
      data: [
        { value: stats.value.students, itemStyle: { color: "#18a058" } },
        { value: stats.value.teachers, itemStyle: { color: "#2080f0" } },
        { value: stats.value.courses, itemStyle: { color: "#f0a020" } },
        { value: stats.value.majors, itemStyle: { color: "#d03050" } },
        { value: stats.value.classes, itemStyle: { color: "#8a2be2" } },
        { value: stats.value.scores, itemStyle: { color: "#00ced1" } },
      ],
      itemStyle: {
        borderRadius: [6, 6, 0, 0],
      },
    },
  ],
}));

onMounted(async () => {
  try {
    const [studentRes, teacherRes, courseRes, majorRes, clazzRes, scoreRes] =
      await Promise.all([
        getStudentPage({ page: 1, pageSize: 1 }),
        getTeacherPage({ page: 1, pageSize: 1 }),
        getCoursePage({ page: 1, pageSize: 1 }),
        getMajorPage({ page: 1, pageSize: 1 }),
        getClazzPage({ page: 1, pageSize: 1 }),
        getScorePage({ page: 1, pageSize: 1 }),
      ]);

    stats.value = {
      students: studentRes.data?.total || 0,
      teachers: teacherRes.data?.total || 0,
      courses: courseRes.data?.total || 0,
      majors: majorRes.data?.total || 0,
      classes: clazzRes.data?.total || 0,
      scores: scoreRes.data?.total || 0,
    };
  } catch (error) {
    console.error("Failed to load dashboard stats:", error);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="dashboard">
    <div class="welcome-section">
      <h2 class="welcome-title">
        欢迎回来，{{ userStore.userInfo?.realName || "用户" }}！
      </h2>
      <p class="welcome-subtitle">今天是美好的一天，开始高效管理学生信息吧</p>
    </div>

    <!-- 统计卡片区域 - 六个一行 -->
    <n-spin :show="loading">
      <div class="stats-row">
        <n-card
          v-for="item in statItems"
          :key="item.key"
          class="stat-card"
          hoverable
        >
          <n-statistic
            :label="item.label"
            :value="stats[item.key as keyof typeof stats]"
          >
            <template #prefix>
              <n-icon
                :component="item.icon"
                :style="{ color: item.color }"
                :size="24"
              />
            </template>
          </n-statistic>
        </n-card>
      </div>
    </n-spin>

    <!-- 快速操作区域 -->
    <n-card title="快速操作" class="action-card" style="margin-top: 20px">
      <n-space wrap :size="[16, 16]">
        <router-link to="/students" class="quick-action">
          <n-icon :component="PeopleOutline" :size="32" color="#18a058" />
          <span>学生管理</span>
        </router-link>
        <router-link to="/teachers" class="quick-action">
          <n-icon :component="SchoolOutline" :size="32" color="#2080f0" />
          <span>教师管理</span>
        </router-link>
        <router-link to="/courses" class="quick-action">
          <n-icon :component="BookOutline" :size="32" color="#f0a020" />
          <span>课程管理</span>
        </router-link>
        <router-link to="/majors" class="quick-action">
          <n-icon :component="LibraryOutline" :size="32" color="#d03050" />
          <span>专业管理</span>
        </router-link>
        <router-link to="/classes" class="quick-action">
          <n-icon :component="AlbumsOutline" :size="32" color="#8a2be2" />
          <span>班级管理</span>
        </router-link>
        <router-link to="/scores" class="quick-action">
          <n-icon :component="TrophyOutline" :size="32" color="#00ced1" />
          <span>成绩管理</span>
        </router-link>
      </n-space>
    </n-card>

    <!-- 图表区域 -->
    <n-grid :x-gap="20" :y-gap="20" :cols="24" style="margin-top: 20px">
      <n-grid-item :span="24" :md="12">
        <n-card class="chart-card">
          <v-chart class="chart" :option="pieOption" autoresize />
        </n-card>
      </n-grid-item>
      <n-grid-item :span="24" :md="12">
        <n-card class="chart-card">
          <v-chart class="chart" :option="barOption" autoresize />
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 0;
}

.welcome-section {
  margin-bottom: 24px;
}

.welcome-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.welcome-subtitle {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.stats-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 140px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-card {
  height: 100%;
}

.chart-card {
  height: 100%;
}

.chart {
  height: 320px;
  width: 100%;
}

.quick-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 100px;
  border-radius: 12px;
  background: #f5f7fa;
  text-decoration: none;
  color: #333;
  transition: all 0.3s ease;
}

.quick-action:hover {
  background: #e8f5e9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 160, 88, 0.15);
}

.quick-action span {
  margin-top: 8px;
  font-size: 13px;
}
</style>
