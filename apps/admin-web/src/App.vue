<template>
  <!-- 根组件只保留路由出口，具体布局交由各页面路由控制。 -->
  <RouterView />
</template>

<script setup lang="ts">
// 这里不放业务逻辑，避免全局状态和布局耦合。
</script>
