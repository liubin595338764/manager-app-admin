<template>
  <section class="page-section">
    <Card>
      <template #title>版本管理</template>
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
            <Select
              v-model="filters.channelCode"
              :options="channelFilterOptions"
              option-label="label"
              option-value="value"
              placeholder="渠道"
              show-clear
              class="w-14rem"
            />
            <Select
              v-model="filters.status"
              :options="versionStatusOptions"
              option-label="label"
              option-value="value"
              placeholder="版本状态"
              show-clear
              class="w-12rem"
            />
            <InputText v-model.trim="filters.versionName" placeholder="版本号" />
            <InputNumber v-model="filters.buildNumber" placeholder="Build" :use-grouping="false" />
            <Button label="查询" icon="pi pi-search" @click="loadVersions" :disabled="!selectedAppId" />
          </div>
          <Button label="新增版本" icon="pi pi-plus" @click="openCreateDialog" :disabled="!selectedAppId" />
        </div>

        <DataTable :value="versions" data-key="id" :loading="loading" striped-rows>
          <Column field="id" header="ID" />
          <Column field="platform" header="平台" />
          <Column field="channel_code" header="渠道" />
          <Column field="version_name" header="版本号" />
          <Column field="build_number" header="Build" />
          <Column field="update_mode" header="更新方式" />
          <Column header="强制更新">
            <template #body="slotProps">
              <Tag :severity="toBoolean(slotProps.data.force_update) ? 'danger' : 'info'" :value="toBoolean(slotProps.data.force_update) ? '是' : '否'" />
            </template>
          </Column>
          <Column header="状态">
            <template #body="slotProps">
              <Tag
                :severity="statusSeverity(slotProps.data.status)"
                :value="slotProps.data.status"
              />
            </template>
          </Column>
          <Column header="downloadUrl" style="min-width: 280px;">
            <template #body="slotProps">
              <div class="url-cell">
                <span class="url-text">{{ slotProps.data.download_url || '-' }}</span>
                <Button
                  v-if="slotProps.data.download_url"
                  text
                  icon="pi pi-copy"
                  aria-label="复制下载地址"
                  @click="copyUrl(slotProps.data.download_url, 'downloadUrl')"
                />
              </div>
            </template>
          </Column>
          <Column header="fallbackUrl" style="min-width: 280px;">
            <template #body="slotProps">
              <div class="url-cell">
                <span class="url-text">{{ slotProps.data.fallback_url || '-' }}</span>
                <Button
                  v-if="slotProps.data.fallback_url"
                  text
                  icon="pi pi-copy"
                  aria-label="复制备用地址"
                  @click="copyUrl(slotProps.data.fallback_url, 'fallbackUrl')"
                />
              </div>
            </template>
          </Column>
          <Column header="操作" style="min-width: 360px;">
            <template #body="slotProps">
              <div class="action-row">
                <Button label="编辑" text icon="pi pi-pencil" @click="openEditDialog(slotProps.data)" />
                <Button
                  v-if="slotProps.data.status !== 'published'"
                  label="发布"
                  text
                  severity="success"
                  icon="pi pi-send"
                  @click="confirmPublish(slotProps.data.id)"
                />
                <Button
                  v-if="slotProps.data.status === 'published'"
                  label="下线"
                  text
                  severity="warn"
                  icon="pi pi-power-off"
                  @click="confirmOffline(slotProps.data.id)"
                />
                <Button
                  label="删除"
                  text
                  severity="danger"
                  icon="pi pi-trash"
                  @click="confirmDelete(slotProps.data.id)"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" modal :header="isEdit ? '编辑版本' : '新增版本'" :style="{ width: '760px' }">
      <div class="form-grid form-grid-2col">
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
          <label>渠道（必须明确选择）</label>
          <Select
            v-model="form.channelCode"
            :options="channelOptionsForForm"
            option-label="label"
            option-value="value"
            :disabled="isEdit"
            placeholder="请选择渠道"
          />
        </div>
        <div class="field-group">
          <label>版本号</label>
          <InputText v-model.trim="form.versionName" placeholder="例如：1.2.0" />
        </div>
        <div class="field-group">
          <label>Build Number</label>
          <InputNumber v-model="form.buildNumber" :use-grouping="false" />
        </div>
        <div class="field-group">
          <label>更新标题</label>
          <InputText v-model.trim="form.title" placeholder="例如：发现新版本" />
        </div>
        <div class="field-group">
          <label>更新方式</label>
          <Select
            v-model="form.updateMode"
            :options="updateModeOptions"
            option-label="label"
            option-value="value"
          />
        </div>
        <div class="field-group field-group-full">
          <label>更新说明（支持多行）</label>
          <Textarea v-model="form.releaseNotes" rows="4" auto-resize />
        </div>
        <div class="field-group field-group-full">
          <label>downloadUrl</label>
          <InputText v-model.trim="form.downloadUrl" placeholder="https://... 或 market://..." />
        </div>
        <div class="field-group field-group-full">
          <label>fallbackUrl</label>
          <InputText v-model.trim="form.fallbackUrl" placeholder="https://..." />
        </div>
        <div class="field-group">
          <label>最低支持 Build</label>
          <InputNumber v-model="form.minSupportedBuild" :use-grouping="false" />
        </div>
        <div class="field-group">
          <label>版本状态</label>
          <Select
            v-model="form.status"
            :options="versionStatusOptions"
            option-label="label"
            option-value="value"
          />
        </div>
      </div>

      <Message severity="warn" class="force-update-banner">
        <div class="force-row">
          <span>强制更新开关（醒目展示）</span>
          <ToggleSwitch v-model="form.forceUpdate" />
        </div>
      </Message>

      <template #footer>
        <Button label="取消" text @click="dialogVisible = false" />
        <Button label="保存" :loading="saving" @click="saveVersion" />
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
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import ToggleSwitch from 'primevue/toggleswitch'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import {
  createVersion,
  deleteVersion,
  getApps,
  getChannels,
  getVersions,
  offlineVersion,
  publishVersion,
  updateVersion
} from '../api/admin'
import { ApiBusinessError } from '../api/http'
import { platformOptions, updateModeOptions, versionStatusOptions } from '../constants/options'
import type { AppChannel, AppVersion, ManagedApp, Platform, UpdateMode, VersionStatus } from '../types/domain'

const route = useRoute()
const router = useRouter()
const confirm = useConfirm()
const toast = useToast()

const loading = ref(false)
const saving = ref(false)
const apps = ref<ManagedApp[]>([])
const channels = ref<AppChannel[]>([])
const versions = ref<AppVersion[]>([])
const selectedAppId = ref<number | null>(null)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const filters = reactive<{
  platform?: Platform
  channelCode?: string
  status?: VersionStatus
  versionName: string
  buildNumber?: number
}>({
  platform: undefined,
  channelCode: undefined,
  status: undefined,
  versionName: '',
  buildNumber: undefined
})

const form = reactive<{
  platform: Platform
  channelCode: string
  versionName: string
  buildNumber: number
  title: string
  releaseNotes: string
  updateMode: UpdateMode
  downloadUrl: string
  fallbackUrl: string
  minSupportedBuild: number
  forceUpdate: boolean
  status: VersionStatus
}>({
  platform: 'android',
  channelCode: '',
  versionName: '',
  buildNumber: 1,
  title: '',
  releaseNotes: '',
  updateMode: 'market',
  downloadUrl: '',
  fallbackUrl: '',
  minSupportedBuild: 0,
  forceUpdate: false,
  status: 'draft'
})

const appOptions = computed(() => apps.value.map((item) => ({
  label: `${item.app_name}（${item.app_key}）`,
  value: item.id
})))

// 列表筛选的渠道选项来自当前 App 所有渠道。
const channelFilterOptions = computed(() => channels.value.map((item) => ({
  label: `${item.platform} / ${item.channel_code}（${item.channel_name}）`,
  value: item.channel_code
})))

// 编辑器渠道选项按平台过滤，避免误选到不同平台渠道。
const channelOptionsForForm = computed(() => channels.value
  .filter((item) => item.platform === form.platform)
  .map((item) => ({
    label: `${item.channel_code}（${item.channel_name}）`,
    value: item.channel_code
  })))

const resetForm = (): void => {
  form.platform = 'android'
  form.channelCode = ''
  form.versionName = ''
  form.buildNumber = 1
  form.title = ''
  form.releaseNotes = ''
  form.updateMode = 'market'
  form.downloadUrl = ''
  form.fallbackUrl = ''
  form.minSupportedBuild = 0
  form.forceUpdate = false
  form.status = 'draft'
}

const toBoolean = (value: boolean | number): boolean => value === true || value === 1

const statusSeverity = (status: VersionStatus): 'success' | 'warn' | 'secondary' => {
  if (status === 'published') return 'success'
  if (status === 'offline') return 'warn'
  return 'secondary'
}

const loadAppsAndInitSelection = async (): Promise<void> => {
  apps.value = await getApps()

  const queryAppId = Number(route.query.appId)
  if (Number.isInteger(queryAppId) && queryAppId > 0) {
    selectedAppId.value = queryAppId
  } else if (apps.value.length > 0) {
    selectedAppId.value = apps.value[0].id
  }
}

const loadChannelsByApp = async (): Promise<void> => {
  if (!selectedAppId.value) {
    channels.value = []
    return
  }

  channels.value = await getChannels({ appId: selectedAppId.value })
}

const loadVersions = async (): Promise<void> => {
  if (!selectedAppId.value) {
    versions.value = []
    return
  }

  loading.value = true

  try {
    versions.value = await getVersions({
      appId: selectedAppId.value,
      platform: filters.platform,
      channelCode: filters.channelCode,
      status: filters.status,
      versionName: filters.versionName || undefined,
      buildNumber: filters.buildNumber
    })
  } catch (error) {
    showError(error, '加载版本列表失败')
  } finally {
    loading.value = false
  }
}

const syncAppQuery = async (): Promise<void> => {
  if (!selectedAppId.value) return
  await router.replace({ path: '/versions', query: { appId: String(selectedAppId.value) } })
}

const openCreateDialog = (): void => {
  isEdit.value = false
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (version: AppVersion): void => {
  isEdit.value = true
  editingId.value = version.id
  form.platform = version.platform
  form.channelCode = version.channel_code
  form.versionName = version.version_name
  form.buildNumber = version.build_number
  form.title = version.title ?? ''
  form.releaseNotes = version.release_notes ?? ''
  form.updateMode = version.update_mode
  form.downloadUrl = version.download_url ?? ''
  form.fallbackUrl = version.fallback_url ?? ''
  form.minSupportedBuild = version.min_supported_build
  form.forceUpdate = toBoolean(version.force_update)
  form.status = version.status
  dialogVisible.value = true
}

const saveVersion = async (): Promise<void> => {
  if (!selectedAppId.value) return

  // 文档要求渠道必须明确选择，因此未选渠道时直接阻止提交。
  if (!form.channelCode || !form.versionName) {
    toast.add({ severity: 'warn', summary: '提示', detail: '渠道和版本号不能为空', life: 2500 })
    return
  }

  if (form.minSupportedBuild > form.buildNumber) {
    toast.add({ severity: 'warn', summary: '提示', detail: '最低支持 Build 不能大于当前 Build', life: 2500 })
    return
  }

  saving.value = true

  try {
    if (isEdit.value && editingId.value) {
      await updateVersion(editingId.value, {
        versionName: form.versionName,
        buildNumber: form.buildNumber,
        title: form.title || undefined,
        releaseNotes: form.releaseNotes || undefined,
        updateMode: form.updateMode,
        downloadUrl: form.downloadUrl || undefined,
        fallbackUrl: form.fallbackUrl || undefined,
        minSupportedBuild: form.minSupportedBuild,
        forceUpdate: form.forceUpdate,
        status: form.status
      })
    } else {
      await createVersion(selectedAppId.value, {
        platform: form.platform,
        channelCode: form.channelCode,
        versionName: form.versionName,
        buildNumber: form.buildNumber,
        title: form.title || undefined,
        releaseNotes: form.releaseNotes || undefined,
        updateMode: form.updateMode,
        downloadUrl: form.downloadUrl || undefined,
        fallbackUrl: form.fallbackUrl || undefined,
        minSupportedBuild: form.minSupportedBuild,
        forceUpdate: form.forceUpdate,
        status: form.status
      })
    }

    toast.add({ severity: 'success', summary: '成功', detail: '保存成功', life: 2000 })
    dialogVisible.value = false
    await loadVersions()
  } catch (error) {
    showError(error, '保存版本失败')
  } finally {
    saving.value = false
  }
}

const confirmPublish = (versionId: number): void => {
  // 文档要求发布前二次确认。
  confirm.require({
    message: '确认发布该版本吗？发布后客户端可能收到更新提示。',
    header: '发布确认',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      try {
        await publishVersion(versionId)
        toast.add({ severity: 'success', summary: '成功', detail: '版本已发布', life: 2000 })
        await loadVersions()
      } catch (error) {
        showError(error, '发布版本失败')
      }
    }
  })
}

const confirmOffline = (versionId: number): void => {
  // 文档要求下线前二次确认。
  confirm.require({
    message: '确认下线该版本吗？下线后将不再作为发布版本返回给客户端。',
    header: '下线确认',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      try {
        await offlineVersion(versionId)
        toast.add({ severity: 'success', summary: '成功', detail: '版本已下线', life: 2000 })
        await loadVersions()
      } catch (error) {
        showError(error, '下线版本失败')
      }
    }
  })
}

const confirmDelete = (versionId: number): void => {
  confirm.require({
    message: '确认删除该版本吗？已发布版本需要先下线再删除。',
    header: '删除确认',
    icon: 'pi pi-trash',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await deleteVersion(versionId)
        toast.add({ severity: 'success', summary: '成功', detail: '版本已删除', life: 2000 })
        await loadVersions()
      } catch (error) {
        showError(error, '删除版本失败')
      }
    }
  })
}

const copyUrl = async (url: string, label: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(url)
    toast.add({ severity: 'success', summary: '已复制', detail: `${label} 已复制到剪贴板`, life: 2000 })
  } catch {
    toast.add({ severity: 'warn', summary: '提示', detail: '复制失败，请手动复制', life: 2500 })
  }
}

const showError = (error: unknown, fallback: string): void => {
  const detail = error instanceof ApiBusinessError ? error.message : fallback
  toast.add({ severity: 'error', summary: '错误', detail, life: 3000 })
}

watch(() => form.platform, () => {
  // 新增模式下切换平台后清空渠道，防止平台与渠道组合不匹配。
  if (!isEdit.value) {
    form.channelCode = ''
  }
})

watch(selectedAppId, async () => {
  await syncAppQuery()
  await loadChannelsByApp()
  await loadVersions()
})

onMounted(async () => {
  await loadAppsAndInitSelection()
  await loadChannelsByApp()
  await loadVersions()
})
</script>
