<script setup lang="ts">
// One content block of the investigation report (port of pages/case_studies/_block.html).
const props = defineProps<{ b: any; exhibit: number; title: string }>()
const b = props.b
// a missing cell is simply empty
const cell = (row: string[], i: number) => row[i] ?? ''
</script>

<template>
  <h3 v-if="b.heading" class="rp-h3">{{ b.heading }}</h3>
  <div v-if="b.block_type === 'text'" class="rp-text" v-html="b.body_rich"></div>

  <figure v-else-if="b.block_type === 'image'" class="rp-exhibit b-paper">
    <img class="no-shimmer" :src="b.image_src" :alt="b.caption || b.heading || title" loading="lazy" />
    <figcaption v-if="b.caption"><span class="b-mono">Exhibit {{ exhibit }}</span>{{ b.caption }}</figcaption>
  </figure>

  <div v-else-if="b.block_type === 'gallery'" class="rp-gallery">
    <figure v-for="(row, i) in b.rows" :key="i" class="rp-exhibit b-paper"><img class="no-shimmer" loading="lazy" :src="cell(row, 0)" :alt="cell(row, 1) || b.heading || title" /><figcaption v-if="cell(row, 1)">{{ cell(row, 1) }}</figcaption></figure>
  </div>

  <ul v-else-if="b.block_type === 'kpis'" class="rp-kpis">
    <li v-for="(row, i) in b.rows" :key="i"><strong>{{ cell(row, 0) }}</strong><span>{{ cell(row, 1) }}</span></li>
  </ul>

  <div v-else-if="b.block_type === 'cards'" class="rp-cards">
    <article v-for="(row, i) in b.rows" :key="i" class="rp-card"><h4>{{ cell(row, 0) }}</h4><p>{{ cell(row, 1) }}</p></article>
  </div>

  <div v-else-if="b.block_type === 'personas'" class="persona-group">
    <article v-for="(row, i) in b.rows" :key="i" class="persona-file">
        <header>
          <span aria-hidden="true">{{ cell(row, 0).slice(0, 1) }}</span>
          <div><h4>{{ cell(row, 0) }}</h4><small>{{ cell(row, 1) }}</small></div>
        </header>
        <p>{{ cell(row, 2) }}</p>
        <dl>
          <div v-for="(label, j) in ['Role focus', 'Design consideration', 'Potential risk', 'Design response']" :key="label">
            <dt>{{ label }}</dt><dd>{{ cell(row, j + 3) }}</dd>
          </div>
        </dl>
    </article>
  </div>

  <div v-else-if="b.block_type === 'table'" class="rp-table" tabindex="0" role="region" :aria-label="b.heading || 'Table'"><table>
    <thead v-if="b.rows.length"><tr><th v-for="(c, j) in b.rows[0]" :key="j" scope="col">{{ c }}</th></tr></thead><tbody>
    <tr v-for="(row, i) in b.rows.slice(1)" :key="i"><td v-for="(c, j) in b.rows_rich[i + 1]" :key="j" v-html="c"></td></tr>
  </tbody></table></div>

  <figure v-else-if="b.block_type === 'compare'" class="rp-exhibit rp-compare-fig b-paper">
    <div class="rp-compare">
      <img :src="b.image_src" alt="Before" class="rp-before no-shimmer">
      <img :src="b.image2_src" alt="After" class="rp-after no-shimmer">
      <span class="rp-tagl b-mono" aria-hidden="true">After</span><span class="rp-tagr b-mono" aria-hidden="true">Before</span>
      <span class="rp-line" aria-hidden="true"></span><span class="rp-knob" aria-hidden="true">&#8596;</span>
      <input type="range" min="0" max="100" value="50" class="rp-range" aria-label="Drag to compare before and after">
    </div>
    <figcaption v-if="b.caption"><span class="b-mono">Exhibit {{ exhibit }}</span>{{ b.caption }}</figcaption>
  </figure>

  <blockquote v-else-if="b.block_type === 'quote'" class="rp-quote" v-html="b.quote_html"></blockquote>

  <div v-else-if="b.block_type === 'embed'" class="rp-embed"><iframe :src="b.link_url" :title="b.heading || 'Embedded prototype'" loading="lazy" allowfullscreen></iframe></div>

  <p v-else-if="b.block_type === 'button'" class="rp-action"><a :href="b.link_url" class="b-btn b-btn--primary" :target="b.link_url.slice(0, 4) === 'http' ? '_blank' : undefined" :rel="b.link_url.slice(0, 4) === 'http' ? 'noopener' : undefined">{{ b.link_label || 'Open' }} &rarr;</a></p>
</template>
