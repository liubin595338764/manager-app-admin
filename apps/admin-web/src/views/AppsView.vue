<template>
  <section class="page-section">
    <Card>
      <template #title>App 列表</template>
      <template #content>
        <div class="toolbar-row">
          <div class="filter-row">
            <InputText v-model.trim="filters.appKey" placeholder="按 appKey 筛选" />
            <InputText v-model.trim="filters.appName" placeholder="按 appName 筛选" />
            <Select
              v-model="filters.status"
              :options="enableStatusOptions"
              option-label="label"
              option-value="value"
              placeholder="状态"
              show-clear
              class="w-10rem"
            />
            <Button label="查询" icon="pi pi-search" @click="loadApps" />
            <Button label="重置" severity="secondary" text @click="resetFilters" />
          </div>
          <Button label="新增 App" icon="pi pi-plus" @click="openCreateDialog" />
        </div>

        <DataTable :value="apps" data-key="id" :loading="loading" striped-rows>
          <Column field="id" header="ID" />
          <Column field="app_name" header="App 名称" />
          <Column field="app_key" header="App Key" />
          <Column field="description" header="描述" />
          <Column header="状态">
            <template #body="slotProps">
              <Tag :severity="slotProps.data.status === 'enabled' ? 'success' : 'danger'" :value="slotProps.data.status" />
            </template>
          </Column>
          <Column header="操作" style="min-width: 420px;">
            <template #body="slotProps">
              <div class="action-row">
                <Button label="编辑" text icon="pi pi-pencil" @click="openEditDialog(slotProps.data)" />
                <Button
                  v-if="slotProps.data.status === 'enabled'"
                  label="禁用"
                  text
                  severity="warn"
                  icon="pi pi-ban"
                  @click="changeStatus(slotProps.data.id, 'disabled')"
                />
                <Button
                  v-else
                  label="启用"
                  text
                  severity="success"
                  icon="pi pi-check"
                  @click="changeStatus(slotProps.data.id, 'enabled')"
                />
                <Button
                  label="渠道"
                  text
                  icon="pi pi-sitemap"
                  @click="goToChannels(slotProps.data.id)"
                />
                <Button
                  label="版本"
                  text
                  icon="pi pi-tags"
                  @click="goToVersions(slotProps.data.id)"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" modal :header="isEdit ? '编辑 App' : '新增 App'" :style="{ width: '520px' }">
      <div class="form-grid">
        <div class="field-group">
          <label>App 名称</label>
          <InputText v-model.trim="form.appName" placeholder="例如：用户端 App" />
        </div>
        <div class="field-group">
          <label>App Key</label>
          <InputText v-model.trim="form.appKey" placeholder="例如：user_app" :disabled="isEdit" />
        </div>
        <div class="field-group">
          <label>描述</label>
          <Textarea v-model="form.description" rows="3" auto-resize />
        </div>
        <div class="field-group" v-if="!isEdit">
          <label>状态</label>
          <Select v-model="form.status" :options="enableStatusOptions" option-label="label" option-value="value" />
        </div>
      </div>
      <template #footer>
        <Button label="取消" text @click="dialogVisible = false" />
        <Button label="保存" :loading="saving" @click="saveApp" />
      </template>
    </Dialog>
  </section>
</template>

<script setup lang="ts">
import Button from 'primevue/button'
import Card from 'primevue/card'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { createApp, getApps, toggleAppStatus, updateApp } from '../api/admin'
import { ApiBusinessError } from '../api/http'
import { enableStatusOptions } from '../constants/options'
import type { EnableStatus, ManagedApp } from '../types/domain'

const router = useRouter()
const toast = useToast()

const loading = ref(false)
const saving = ref(false)
const apps = ref<ManagedApp[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)

// 列表筛选项与后端过滤参数保持一致。
const filters = reactive<{ appKey: string, appName: string, status?: EnableStatus }>({
  appKey: '',
  appName: '',
  status: undefined
})

// 弹窗表单统一复用新增与编辑场景。
const form = reactive<{ appName: string, appKey: string, description: string, status: EnableStatus }>({
  appName: '',
  appKey: '',
  description: '',
  status: 'enabled'
})

const resetForm = (): void => {
  form.appName = ''
  form.appKey = ''
  form.description = ''
  form.status = 'enabled'
}

const loadApps = async (): Promise<void> => {
  loading.value = true

  try {
    apps.value = await getApps({
      appKey: filters.appKey || undefined,
      appName: filters.appName || undefined,
      status: filters.status
    })
  } catch (error) {
    showError(error, '加载 App 列表失败')
  } finally {
    loading.value = false
  }
}

const resetFilters = async (): Promise<void> => {
  filters.appKey = ''
  filters.appName = ''
  filters.status = undefined
  await loadApps()
}

const openCreateDialog = (): void => {
  isEdit.value = false
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (app: ManagedApp): void => {
  isEdit.value = true
  editingId.value = app.id
  form.appName = app.app_name
  form.appKey = app.app_key
  form.description = app.description ?? ''
  form.status = app.status
  dialogVisible.value = true
}

const saveApp = async (): Promise<void> => {
  if (!form.appName || !form.appKey) {
    toast.add({ severity: 'warn', summary: '提示', detail: 'App 名称和 App Key 不能为空', life: 2500 })
    return
  }

  saving.value = true

  try {
    if (isEdit.value && editingId.value) {
      await updateApp(editingId.value, {
        appName: form.appName,
        appKey: form.appKey,
        description: form.description || undefined
      })
    } else {
      await createApp({
        appName: form.appName,
        appKey: form.appKey,
        description: form.description || undefined,
        status: form.status
      })
    }

    toast.add({ severity: 'success', summary: '成功', detail: '保存成功', life: 2000 })
    dialogVisible.value = false
    await loadApps()
  } catch (error) {
    showError(error, '保存 App 失败')
  } finally {
    saving.value = false
  }
}

const changeStatus = async (appId: number, status: EnableStatus): Promise<void> => {
  try {
    await toggleAppStatus(appId, status)
    toast.add({ severity: 'success', summary: '成功', detail: `已${status === 'enabled' ? '启用' : '禁用'} App`, life: 2000 })
    await loadApps()
  } catch (error) {
    showError(error, '更新状态失败')
  }
}

const goToChannels = async (appId: number): Promise<void> => {
  await router.push({ path: '/channels', query: { appId: String(appId) } })
}

const goToVersions = async (appId: number): Promise<void> => {
  await router.push({ path: '/versions', query: { appId: String(appId) } })
}

const showError = (error: unknown, fallback: string): void => {
  const detail = error instanceof ApiBusinessError ? error.message : fallback
  toast.add({ severity: 'error', summary: '错误', detail, life: 3000 })
}

onMounted(async () => {
  await loadApps()
})
</script>
