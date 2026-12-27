// Site-wide data for the page frame. Fetched once per request.
export async function useSite() {
  const { data } = await useAsyncData('site-layout', () => $fetch('/api/site/layout'))
  const layout = data.value!
  /** Editable copy: t('works.title', 'List of Projects'). Returns HTML (use with v-html). */
  const t = (key: string, fallback = '') => {
    const v = layout.texts[key]
    return v !== undefined && v !== null && v !== '' ? v : fallback
  }
  return { ...layout, t }
}
