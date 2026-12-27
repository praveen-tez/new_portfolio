// Messages, the "are you sure?" box and the little "Saved" note.
export interface Toast { id: number; text: string; kind: 'success' | 'warning' | 'error' | 'info' }
export interface ConfirmOptions { title: string; what?: string; where?: string; yes?: string; no?: string; /** Style the confirm button as destructive (default: guessed from the button text). */ danger?: boolean }

let resolver: ((ok: boolean) => void) | null = null
let nextId = 1

export function useAdminUi() {
  const toasts = useState<Toast[]>('admin-toasts', () => [])
  const savedNote = useState<{ text: string; bad: boolean; shown: boolean }>('admin-saved', () => ({ text: '', bad: false, shown: false }))
  const dialog = useState<ConfirmOptions | null>('admin-confirm', () => null)
  let timer: ReturnType<typeof setTimeout> | undefined

  /** A standard message at the top of the page. Hides itself after 6 seconds. */
  function toast(text: string, kind: Toast['kind'] = 'success') {
    const id = nextId++
    toasts.value = [...toasts.value, { id, text, kind }]
    setTimeout(() => { toasts.value = toasts.value.filter((t) => t.id !== id) }, 6000)
  }

  function dismiss(id: number) { toasts.value = toasts.value.filter((t) => t.id !== id) }

  /** The small note at the bottom right ("Saving…", "Saved."). Errors stay until the next note. */
  function saved(text: string, bad = false) {
    clearTimeout(timer)
    savedNote.value = { text, bad, shown: true }
    if (!bad && text !== 'Saving…') timer = setTimeout(() => { savedNote.value = { ...savedNote.value, shown: false } }, 2200)
  }

  /** Ask a yes/no question in a dialog. */
  function confirm(options: ConfirmOptions): Promise<boolean> {
    resolver?.(false)
    dialog.value = options
    return new Promise((res) => { resolver = res })
  }
  function answer(ok: boolean) {
    dialog.value = null
    resolver?.(ok)
    resolver = null
  }

  return { toasts, savedNote, dialog, toast, dismiss, saved, confirm, answer }
}
