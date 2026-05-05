<template>
  <section class="page-section">
    <Card>
      <template #title>渠道管理</template>
      <template #content>
        <div class="toolbar-row">
          <div class="filter-row">
            <Select
              v-model="selectedAppId"
              :options="appOptions"
              option-label="label"
              option-value="value"
              placeholder="选择 App"
              class="w-14rem"
            />
            <Select
              v-model="filters.platform"
              :options="platformOptions"
              option-label="label"
              option-value="value"
              placeholder="平台"
              show-clear
              class="w-12rem"
            />
            <InputText v-model.trim="filters.channelCode" placeholder="按 channelCode 筛选" />
            <Select
              v-model="filters.status"
              :options="enableStatusOptions"
              option-label="label"
              option-value="value"
              placeholder="状态"
              show-clear
              class="w-10rem"
            />
            <Button label="查询" icon="pi pi-search" @click="loadChannels" :disabled="!selectedAppId" />
          </div>
          <div class="action-row">
            <Button
              label="初始化默认渠道"
              icon="pi pi-bolt"
              severity="help"
              @click="handleInitDefaults"
              :disabled="!selectedAppId"
            />
            <Button label="新增渠道" icon="pi pi-plus" @click="openCreateDialog" :disabled="!selectedAppId" />
          </div>
        </div>

        <DataTable :value="channels" data-key="id" :loading="loading" striped-rows>
          <Column field="id" header="ID" />
          <Column field="platform" header="平台" />
          <Column field="channel_code" header="渠道编码" />
          <Column field="channel_name" header="渠道名称" />
          <Column field="market_url" header="市场地址" />
          <Column field="fallback_url" header="备用下载" />
          <Column header="状态">
            <template #body="slotProps">
              <Tag :severity="slotProps.data.status === 'enabled' ? 'success' : 'danger'" :value="slotProps.data.status" />
            </template>
          </Column>
          <Column header="操作" style="min-width: 260px;">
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
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" modal :header="isEdit ? '编辑渠道' : '新增渠道'" :style="{ width: '640px' }">
      <div class="form-grid">
        <div class="field-group">
          <label>平台</label>
          <Select
            v-model="form.platform"
            :options="platformOptions"
            option-label="label"
            option-value="value"
            :disabled="isEdit"
          />
        </div>
        <div class="field-group">
          <label>渠道编码</label>
          <InputText v-model.trim="form.channelCode" :disabled="isEdit" placeholder="例如：huawei / all" />
        </div>
        <div class="field-group">
          <label>渠道名称</label>
          <InputText v-model.trim="form.channelName" placeholder="例如：华为应用市场" />
        </div>
        <div class="field-group">
          <label>包名（Android）</label>
          <InputText v-model.trim="form.packageName" placeholder="com.example.app" />
        </div>
        <div class="field-group">
          <label>Bundle ID（iOS）</label>
          <InputText v-model.trim="form.bundleId" placeholder="com.example.app" />
        </div>
        <div class="field-group">
          <label>市场地址</label>
          <InputText v-model.trim="form.marketUrl" placeholder="mimarket://... 或 https://..." />
        </div>
        <div class="field-group">
          <label>下载地址</label>
          <InputText v-model.trim="form.downloadUrl" placeholder="https://...apk" />
        </div>
        <div class="field-group">
          <label>备用地址</label>
          <InputText v-model.trim="form.fallbackUrl" placeholder="https://..." />
        </div>
        <div class="field-group" v-if="!isEdit">
          <label>状态</label>
          <Select v-model="form.status" :options="enableStatusOptions" option-label="label" option-value="value" />
        </div>
      </div>
      <template #footer>
        <Button label="取消" text @click="dialogVisible = false" />
        <Button label="保存" :loading="saving" @click="saveChannel" />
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
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { createChannel, getApps, getChannels, initDefaultChannels, toggleChannelStatus, updateChannel } from '../api/admin'
import { ApiBusinessError } from '../api/http'
import { enableStatusOptions, platformOptions } from '../constants/options'
import type { AppChannel, EnableStatus, ManagedApp, Platform } from '../types/domain'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const loading = ref(false)
const saving = ref(false)
const apps = ref<ManagedApp[]>([])
const channels = ref<AppChannel[]>([])
const selectedAppId = ref<number | null>(null)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const filters = reactive<{ platform?: Platform, channelCode: string, status?: EnableStatus }>({
  platform: undefined,
  channelCode: '',
  status: undefined
})

const form = reactive<{
  platform: Platform
  channelCode: string
  channelName: string
  packageName: string
  bundleId: string
  marketUrl: string
  downloadUrl: string
  fallbackUrl: string
  status: EnableStatus
}>({
  platform: 'android',
  channelCode: '',
  channelName: '',
  packageName: '',
  bundleId: '',
  marketUrl: '',
  downloadUrl: '',
  fallbackUrl: '',
  status: 'enabled'
})

// 选择框数据转换，避免模板层直接耦合后端字段命名。
const appOptions = computed(() => apps.value.map((item) => ({
  label: `${item.app_name}（${item.app_key}）`,
  value: item.id
})))

const resetForm = (): void => {
  form.platform = 'android'
  form.channelCode = ''
  form.channelName = ''
  form.packageName = ''
  form.bundleId = ''
  form.marketUrl = ''
  form.downloadUrl = ''
  form.fallbackUrl = ''
  form.status = 'enabled'
}

const loadAppsForSelection = async (): Promise<void> => {
  apps.value = await getApps()

  const queryAppId = Number(route.query.appId)
  if (Number.isInteger(queryAppId) && queryAppId > 0) {
    selectedAppId.value = queryAppId
  } else if (!selectedAppId.value && apps.value.length > 0) {
    selectedAppId.value = apps.value[0].id
  }
}

const loadChannels = async (): Promise<void> => {
  if (!selectedAppId.value) {
    channels.value = []
    return
  }

  loading.value = true

  try {
    channels.value = await getChannels({
      appId: selectedAppId.value,
      platform: filters.platform,
      channelCode: filters.channelCode || undefined,
      status: filters.status
    })
  } catch (error) {
    showError(error, '加载渠道列表失败')
  } finally {
    loading.value = false
  }
}

const syncAppQuery = async (): Promise<void> => {
  if (!selectedAppId.value) return

  // 用 query 保留当前选中的 App，方便页面刷新后保持上下文。
  await router.replace({ path: '/channels', query: { appId: String(selectedAppId.value) } })
}

const handleInitDefaults = async (): Promise<void> => {
  if (!selectedAppId.value) return

  try {
    const result = await initDefaultChannels(selectedAppId.value)
    toast.add({
      severity: 'success',
      summary: '初始化完成',
      detail: `新增 ${result.created} 条，跳过 ${result.skipped} 条`,
      life: 2600
    })
    await loadChannels()
  } catch (error) {
    showError(error, '初始化默认渠道失败')
  }
}

const openCreateDialog = (): void => {
  isEdit.value = false
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (channel: AppChannel): void => {
  isEdit.value = true
  editingId.value = channel.id
  form.platform = channel.platform
  form.channelCode = channel.channel_code
  form.channelName = channel.channel_name
  form.packageName = channel.package_name ?? ''
  form.bundleId = channel.bundle_id ?? ''
  form.marketUrl = channel.market_url ?? ''
  form.downloadUrl = channel.download_url ?? ''
  form.fallbackUrl = channel.fallback_url ?? ''
  form.status = channel.status
  dialogVisible.value = true
}

const saveChannel = async (): Promise<void> => {
  if (!selectedAppId.value) return

  if (!form.channelName || !form.channelCode) {
    toast.add({ severity: 'warn', summary: '提示', detail: '渠道编码和名称不能为空', life: 2500 })
    return
  }

  saving.value = true

  try {
    if (isEdit.value && editingId.value) {
      await updateChannel(editingId.value, {
        channelName: form.channelName,
        packageName: form.packageName || undefined,
        bundleId: form.bundleId || undefined,
        marketUrl: form.marketUrl || undefined,
        downloadUrl: form.downloadUrl || undefined,
        fallbackUrl: form.fallbackUrl || undefined
      })
    } else {
      await createChannel(selectedAppId.value, {
        platform: form.platform,
        channelCode: form.channelCode,
        channelName: form.channelName,
        packageName: form.packageName || undefined,
        bundleId: form.bundleId || undefined,
        marketUrl: form.marketUrl || undefined,
        downloadUrl: form.downloadUrl || undefined,
        fallbackUrl: form.fallbackUrl || undefined,
        status: form.status
      })
    }

    toast.add({ severity: 'success', summary: '成功', detail: '保存成功', life: 2000 })
    dialogVisible.value = false
    await loadChannels()
  } catch (error) {
    showError(error, '保存渠道失败')
  } finally {
    saving.value = false
  }
}

const changeStatus = async (channelId: number, status: EnableStatus): Promise<void> => {
  try {
    await toggleChannelStatus(channelId, status)
    toast.add({ severity: 'success', summary: '成功', detail: `已${status === 'enabled' ? '启用' : '禁用'}渠道`, life: 2000 })
    await loadChannels()
  } catch (error) {
    showError(error, '更新渠道状态失败')
  }
}

const showError = (error: unknown, fallback: string): void => {
  const detail = error instanceof ApiBusinessError ? error.message : fallback
  toast.add({ severity: 'error', summary: '错误', detail, life: 3000 })
}

watch(selectedAppId, async () => {
  await syncAppQuery()
  await loadChannels()
})

onMounted(async () => {
  await loadAppsForSelection()
  await loadChannels()
})
</script>
