// Prints editable-copy HTML exactly as it is, with no wrapper element (v-html always needs one).
import { createStaticVNode, defineComponent } from 'vue'
export default defineComponent({
  name: 'SiteRaw',
  props: { html: { type: String, default: '' } },
  setup: (props) => () => createStaticVNode(props.html, 1),
})
