<script setup lang="ts">
// The sign-in screen: the form on one side, a quiet brand panel on the other.
definePageMeta({ layout: false })
const route = useRoute()
const api = useAdminApi()
useAdminTheme()
const { data: info } = await useAsyncData('admin-login-info', () => $fetch<{ logo_url: string; fonts_url: string; look_css: string }>('/api/admin/login-info').catch(() => null))

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const failed = ref(false)
const busy = ref(false)
const message = ref('')

useHead({
  title: 'Sign in | Portfolio studio',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap' },
    ...(info.value?.fonts_url ? [{ rel: 'stylesheet', href: info.value.fonts_url }] : []),
  ],
  style: info.value?.look_css ? [{ innerHTML: info.value.look_css }] : [],
})

async function submit() {
  busy.value = true
  failed.value = false
  message.value = ''
  try {
    const res = await api<{ next: string }>('/login', { method: 'POST', body: { username: username.value, password: password.value, next: String(route.query.next || '') } })
    window.location.href = res.next // a full load, so the admin starts clean
  } catch (e) {
    failed.value = true
    const err = api.errors(e)
    if ((e as any)?.statusCode === 429) message.value = err._form || ''
    busy.value = false
  }
}
</script>

<template>
  <div class="login">
    <main class="login-main">
      <div class="login-top">
        <a href="/" aria-label="Back to the portfolio"><img :src="info?.logo_url || '/assets/logos/TA Logo_White.webp'" alt="" width="34" height="34"></a>
        <a class="btn btn-ghost btn-sm" href="/">View portfolio</a>
      </div>
      <div class="login-form-wrap">
        <h1>Sign in to your studio</h1>
        <p>Manage your projects, pages and messages.</p>
        <form id="login-form" class="login-form" @submit.prevent="submit">
          <div v-if="failed" class="alert alert-bad" role="alert"><i class="icon-circle-alert" aria-hidden="true"></i><p>{{ message || 'Incorrect username or password. Please try again.' }}</p></div>
          <div class="field">
            <label class="field-label" for="id_username">Username</label>
            <input id="id_username" v-model="username" class="input" type="text" name="username" required autofocus autocomplete="username" autocapitalize="none" spellcheck="false">
          </div>
          <div class="field">
            <label class="field-label" for="id_password">Password</label>
            <div class="login-pw">
              <input id="id_password" v-model="password" class="input" :type="showPassword ? 'text' : 'password'" name="password" required autocomplete="current-password">
              <button id="reveal-password" type="button" aria-controls="id_password" :aria-pressed="showPassword" @click="showPassword = !showPassword">{{ showPassword ? 'Hide' : 'Show' }}</button>
            </div>
          </div>
          <button class="btn btn-primary" type="submit" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
          <p id="verify-status" class="sr-only" role="status" aria-live="polite">{{ busy ? 'Checking your details.' : '' }}</p>
        </form>
      </div>
      <p class="login-foot">Private area. Authorised people only.</p>
    </main>
    <aside class="login-aside" aria-hidden="true">
      <img :src="info?.logo_url || '/assets/logos/TA Logo_White.webp'" alt="">
      <p>Everything on your portfolio, in one place.</p>
      <small>Projects, pages, messages and analytics.</small>
    </aside>
  </div>
</template>

<style src="../../assets/css/admin.css"></style>
