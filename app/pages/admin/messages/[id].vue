<script setup lang="ts">
// One message. Opening it marks it as read. You can reply by email or WhatsApp, mark it unread, or delete it.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const session = useAdminSession()
const router = useRouter()
const id = Number(useRoute().params.id)

const { data: m } = await useAsyncData(`admin-message-${id}`, () => api(`/messages/${id}`) as Promise<any>)
// Opening it counted as reading it, so the unread badge in the menu changes
onMounted(() => session.refresh())

const isRead = ref(!!m.value?.is_read)
async function setRead(v: boolean) {
  await api(`/messages/${id}`, { method: 'PATCH', body: { is_read: v } })
  isRead.value = v
  ui.toast(v ? 'Marked as read.' : 'Marked as unread.', 'success')
  await session.refresh()
}
async function remove() {
  if (!(await ui.confirm({ title: 'Delete this message?', what: m.value.name, where: 'It cannot be brought back.', yes: 'Yes, delete' }))) return
  await api(`/messages/${id}`, { method: 'DELETE' })
  ui.toast('Message deleted.', 'success')
  await session.refresh()
  await router.push('/admin/messages/')
}
const created = computed(() => {
  const s = m.value?.created_at || ''
  const d = new Date(s.includes('T') || s.endsWith('Z') ? s : s.replace(' ', 'T') + 'Z')
  return isNaN(d.getTime()) ? s : d.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
})
</script>

<template>
  <AdminPage title="Message" crumb="Message details" place="messages" :crumbs="[{ label: 'Messages', to: '/admin/messages/' }]" wide>
    <div v-if="m" class="s-page s-page-narrow">
      <AdminSpecialHead :title="m.name" :sub="'Received ' + created" back="/admin/messages/" back-label="Back to Messages">
        <button type="button" class="btn btn-secondary" @click="setRead(!isRead)"><i :class="isRead ? 'icon-mail' : 'icon-check'" aria-hidden="true"></i>{{ isRead ? 'Mark as unread' : 'Mark as read' }}</button>
        <button type="button" class="btn btn-danger" @click="remove"><i class="icon-trash-2" aria-hidden="true"></i>Delete</button>
      </AdminSpecialHead>

      <div class="s-message">
        <article class="panel">
          <div class="panel-head"><h2>Message</h2><span class="badge" :class="isRead ? 'badge-muted' : 'badge-info'">{{ isRead ? 'Read' : 'Unread' }}</span></div>
          <div class="panel-body s-message-body">{{ m.message }}</div>
        </article>
        <aside class="panel">
          <div class="panel-head"><h2>Sender</h2></div>
          <dl class="panel-body s-dl">
            <dt>Email</dt><dd><a :href="m.reply.email">{{ m.email }}</a></dd>
            <dt>Phone</dt><dd>{{ m.phone || 'Not given' }}</dd>
            <dt>Received</dt><dd>{{ created }}</dd>
          </dl>
          <div class="panel-body s-actions">
            <a class="btn btn-primary" :href="m.reply.email"><i class="icon-reply" aria-hidden="true"></i>Reply by email</a>
            <a v-if="m.reply.whatsapp" class="btn btn-secondary" :href="m.reply.whatsapp" target="_blank" rel="noopener"><i class="icon-message-circle" aria-hidden="true"></i>Reply on WhatsApp</a>
          </div>
        </aside>
      </div>
    </div>
  </AdminPage>
</template>
