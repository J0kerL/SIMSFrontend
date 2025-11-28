<script setup lang="ts">
import { ref, computed, h, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NMenu,
  NIcon,
  NDropdown,
  NAvatar,
  NSpace,
  NButton,
  NText,
  useMessage,
} from "naive-ui";
import {
  HomeOutline,
  PeopleOutline,
  SchoolOutline,
  BookOutline,
  LibraryOutline,
  AlbumsOutline,
  StatsChartOutline,
  PersonCircleOutline,
  SettingsOutline,
  LogOutOutline,
  ChevronBackOutline,
  ChevronForwardOutline,
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const message = useMessage();

// 挂载全局message
onMounted(() => {
  window.$message = message;
});

const collapsed = ref(false);

const menuOptions = computed(() => [
  {
    label: "首页",
    key: "/dashboard",
    icon: () => h(NIcon, null, { default: () => h(HomeOutline) }),
  },
  {
    label: "学生管理",
    key: "/students",
    icon: () => h(NIcon, null, { default: () => h(PeopleOutline) }),
  },
  {
    label: "教师管理",
    key: "/teachers",
    icon: () => h(NIcon, null, { default: () => h(SchoolOutline) }),
  },
  {
    label: "课程管理",
    key: "/courses",
    icon: () => h(NIcon, null, { default: () => h(BookOutline) }),
  },
  {
    label: "专业管理",
    key: "/majors",
    icon: () => h(NIcon, null, { default: () => h(LibraryOutline) }),
  },
  {
    label: "班级管理",
    key: "/classes",
    icon: () => h(NIcon, null, { default: () => h(AlbumsOutline) }),
  },
  {
    label: "成绩管理",
    key: "/scores",
    icon: () => h(NIcon, null, { default: () => h(StatsChartOutline) }),
  },
  {
    label: "用户管理",
    key: "/users",
    icon: () => h(NIcon, null, { default: () => h(PersonCircleOutline) }),
  },
]);

const selectedKey = computed(() => route.path);

const userDropdownOptions = [
  {
    label: "个人信息",
    key: "profile",
    icon: () => h(NIcon, null, { default: () => h(SettingsOutline) }),
  },
  {
    type: "divider",
    key: "d1",
  },
  {
    label: "退出登录",
    key: "logout",
    icon: () => h(NIcon, null, { default: () => h(LogOutOutline) }),
  },
];

function handleMenuSelect(key: string) {
  router.push(key);
}

function handleUserAction(key: string) {
  if (key === "profile") {
    router.push("/profile");
  } else if (key === "logout") {
    userStore.logout();
    message.success("已退出登录");
  }
}
</script>

<template>
  <n-layout has-sider class="main-layout">
    <!-- 侧边栏 -->
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="240"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
      :native-scrollbar="false"
      class="sider"
    >
      <div
        class="logo"
        @click="router.push('/dashboard')"
        style="cursor: pointer"
      >
        <img src="/vite.svg" alt="Logo" class="logo-img" />
        <span v-show="!collapsed" class="logo-text">学生信息管理系统</span>
      </div>
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
        :value="selectedKey"
        @update:value="handleMenuSelect"
      />
    </n-layout-sider>

    <!-- 主内容区 -->
    <n-layout>
      <!-- 顶部导航 -->
      <n-layout-header bordered class="header">
        <n-space justify="space-between" align="center" style="width: 100%">
          <n-button quaternary circle @click="collapsed = !collapsed">
            <template #icon>
              <n-icon>
                <ChevronForwardOutline v-if="collapsed" />
                <ChevronBackOutline v-else />
              </n-icon>
            </template>
          </n-button>

          <n-dropdown
            :options="userDropdownOptions"
            @select="handleUserAction"
            placement="bottom-end"
          >
            <n-space align="center" style="cursor: pointer">
              <n-avatar
                round
                size="small"
                :style="{
                  backgroundColor: '#18a058',
                }"
              >
                {{ userStore.userInfo?.realName?.charAt(0) || "U" }}
              </n-avatar>
              <n-text>{{ userStore.userInfo?.realName || "用户" }}</n-text>
            </n-space>
          </n-dropdown>
        </n-space>
      </n-layout-header>

      <!-- 内容区 -->
      <n-layout-content class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<style scoped>
.main-layout {
  height: 100vh;
}

.sider {
  background-color: #fff;
}

.logo {
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 16px;
  overflow: hidden;
}

.logo-img {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}

.logo-text {
  margin-left: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #18a058;
  white-space: nowrap;
}

.header {
  height: 64px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  background-color: #fff;
}

.content {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 64px);
}
</style>
