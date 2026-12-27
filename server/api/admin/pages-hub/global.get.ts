// The Settings screen: shortcuts to everything that changes the whole website (admin_site.global_view).
import { GLOBAL_GROUPS } from '../../../utils/hubs'

export default defineEventHandler(() => ({
  title: 'Settings',
  intro: 'Things that change the whole website at once: how it looks, its menus and its wording.',
  groups: GLOBAL_GROUPS,
}))
