<script setup lang="ts">
// Wraps every admin screen: title, one-line description, breadcrumbs, side-menu highlight and the actions slot.
import { placeForPath } from '../../../server/admin/resources'

const props = defineProps<{
  title: string
  intro?: string
  place?: string
  crumbs?: { label: string; to?: string }[]
  /** Last breadcrumb. Detail pages say "Skill details" here instead of repeating the item's name. */
  crumb?: string
  /** Small label above the title, such as "Skill details". */
  eyebrow?: string
  /** No page header (the screen prints its own header). */
  wide?: boolean
  /** Extra classes for <body>. */
  bodyClass?: string
  /** Keep the content to 960px (used by forms). */
  narrow?: boolean
}>()

const route = useRoute()
const crumbsState = useState<{ label: string; to?: string }[]>('admin-crumbs', () => [])
const placeState = useState<string>('admin-place', () => '')

// Dashboard > ... > this page. Shown at the top of the page, with a back button to the parent.
const trail = computed(() => [{ label: 'Dashboard', to: '/admin/' }, ...(props.crumbs ?? []), { label: props.crumb || props.title }])
// Only the page you came from and this page are shown, e.g. "Blog posts > Import from Medium".
const shown = computed(() => trail.value.slice(-2))

watchEffect(() => {
  crumbsState.value = trail.value
  placeState.value = props.place || placeForPath(route.path)
})
useHead({
  title: computed(() => props.title + ' | Portfolio studio'),
  bodyAttrs: { class: computed(() => props.bodyClass || '') },
})
</script>

<template>
  <div class="page" :class="{ 'page-narrow': narrow }">
    <nav v-if="crumbs?.length" class="page-crumbs" aria-label="Breadcrumbs">
      <ol class="breadcrumb">
        <template v-for="(c, i) in shown" :key="i">
          <li v-if="i > 0" class="crumb-sep" aria-hidden="true"><i class="icon-chevron-right"></i></li>
          <li><NuxtLink v-if="c.to && i < shown.length - 1" :to="c.to">{{ c.label }}</NuxtLink><span v-else aria-current="page">{{ c.label }}</span></li>
        </template>
      </ol>
    </nav>
    <header v-if="!wide" class="page-head">
      <div class="page-head-main">
        <p v-if="eyebrow" class="page-eyebrow"><i class="page-eyebrow-dot" aria-hidden="true"></i>{{ eyebrow }}</p>
        <h1 class="page-title">{{ title }}<slot name="title-extra" /></h1>
        <p v-if="intro" class="page-sub">{{ firstSentence(intro) }}</p>
      </div>
      <div v-if="$slots.tools || $slots.actions" class="page-actions">
        <slot name="actions" />
        <ul v-if="$slots.tools" class="page-tools"><slot name="tools" /></ul>
      </div>
    </header>
    <ul v-else-if="$slots.tools" class="page-tools page-tools-solo"><slot name="tools" /></ul>
    <slot />
  </div>
</template>
