<template>
  <Card>
    <template #title>管理后台前端已就绪</template>
    <template #content>
      <p>你可以从这里开始接入版本管理、渠道管理、登录鉴权等页面模块。</p>
      <div class="status-row">
        <Tag severity="success" value="PrimeVue 已启用" />
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import Card from 'primevue/card'
import Tag from 'primevue/tag'

// 占位首页，用于验证 PrimeVue 组件与路由是否正常工作。
</script>
