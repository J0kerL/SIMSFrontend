<script setup lang="ts">
import { useRouter } from "vue-router";
import { NButton, NResult } from "naive-ui";

const router = useRouter();

function goHome() {
  router.push("/");
}

function goBack() {
  router.back();
}
</script>

<template>
  <div class="not-found-page">
    <n-result status="404" title="404" description="抱歉，您访问的页面不存在">
      <template #footer>
        <n-button type="primary" @click="goHome">返回首页</n-button>
        <n-button style="margin-left: 12px" @click="goBack">返回上页</n-button>
      </template>
    </n-result>
  </div>
</template>

<style scoped>
.not-found-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f5f7fa;
}
</style>
