// Sends anyone who is not signed in from /admin/* to the login screen (and signed-in people away from it).
export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith('/admin')) return
  if (import.meta.server) return // the admin is a client-only app
  const session = useAdminSession()
  if (!session.loaded.value) await session.refresh()
  const onLogin = to.path.replace(/\/+$/, '') === '/admin/login'
  if (!session.user.value && !onLogin) return navigateTo({ path: '/admin/login/', query: { next: to.fullPath } })
  if (session.user.value && onLogin) return navigateTo('/admin/')
})
