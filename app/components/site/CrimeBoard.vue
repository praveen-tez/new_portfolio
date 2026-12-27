<script setup lang="ts">
// The interactive investigation board (port of _crimeboard.html). Dragging and tracing threads is done by /js/crimeboard.js.
const props = defineProps<{ home: any; name: string }>()
const { t } = await useSite()
const h = props.home
const wall = h.wall as any[]
</script>

<template>
  <div id="xboard" class="xb" :data-h="h.board_height" :style="'--h:' + h.board_height">
    <div class="xb-bar">
      <p><i aria-hidden="true"></i><span>{{ wall.length }} cases connected</span></p>
      <p class="xb-key" aria-hidden="true"><span class="k-lead" v-html="t('ui.line_of_work', 'Line of work')"></span><span class="k-case" v-html="t('ui.case', 'Case')"></span><span class="k-proof" v-html="t('ui.evidence', 'Evidence')"></span></p>
      <p class="xb-help" v-html="t('board.help', 'Point to trace a connection. Select a case to open its file.')"></p>
    </div>
    <div class="xb-view">
      <div class="xb-canvas">
        <svg class="xb-threads" :viewBox="'0 0 1440 ' + h.board_height" aria-hidden="true"></svg>

        <div class="xb-me xb-item" data-id="me" style="--x:720;--y:500">
          <span class="xb-radar" aria-hidden="true"></span>
          <img v-if="h.about_photo" :src="h.about_photo" alt="" draggable="false" />
          <b>{{ name }}</b><small v-html="t('board.role', 'Lead investigator')"></small>
        </div>

        <div v-for="(lead, li) in h.leads" :key="li" class="xb-group">
          <p class="xb-lead xb-item" tabindex="0" :data-id="'lead' + (li + 1)" data-from="me" :style="'--x:' + lead.x + ';--y:' + lead.y"><b>{{ lead.name }}</b><small>{{ lead.cases.length }} case{{ lead.cases.length === 1 ? '' : 's' }}</small></p>
          <ul>
            <li v-for="c in lead.cases" :key="c.id" :class="['xb-case', 'xb-item', { 'is-pending': !c.has_page }, { 'is-main': c.id === wall[0].id }]" :data-id="'c' + c.id" :data-from="'lead' + (li + 1)" :style="'--x:' + c.x + ';--y:' + c.y + ';--t:' + c.tilt + 'deg'">
              <a :href="c.has_page ? c.card_link : '/works/'" :data-open="c.id" draggable="false">
                <span class="xb-shot"><img loading="lazy" class="no-shimmer" v-if="c.shot" :src="c.shot" alt="" draggable="false" /></span>
                <small>Case {{ pad(c.no, 3) }}<em>{{ c.has_page ? c.file_type : 'Open' }}</em></small>
                <b>{{ c.title }}</b>
                <span v-if="c.clue" class="xb-clue">{{ truncatewords(c.clue, 6) }}</span>
              </a>
            </li>
          </ul>
        </div>

        <figure v-for="(e, i) in h.exhibits" :key="i" class="xb-proof xb-item" :data-id="'e' + (i + 1)" :data-from="'c' + e.case" :style="'--x:' + e.x + ';--y:' + e.y + ';--t:' + (i % 2 === 0 ? '3deg' : '-4deg')">
          <img :src="e.src" :alt="e.stage" draggable="false" /><figcaption>{{ e.stage }}</figcaption>
        </figure>
      </div>

      <aside class="xb-drawer" aria-label="Case file" hidden>
        <button type="button" class="xb-close" v-html="t('ui.close_file', 'Close file')"></button>
        <article v-for="c in wall" :key="c.id" :data-file="c.id" hidden>
          <img v-if="c.shot" :src="c.shot" :alt="c.title" loading="lazy" />
          <p class="xb-meta">Case {{ pad(c.no, 3) }} / {{ c.category }}<template v-if="c.timeline"> / {{ c.timeline }}</template></p>
          <h3>{{ c.title }}</h3>
          <dl>
            <template v-if="c.brief.problem"><dt class="is-problem" v-html="t('ui.reported', 'Reported')"></dt><dd>{{ truncatewords(c.brief.problem, 30) }}</dd></template>
            <template v-else><dt v-html="t('ui.brief', 'Brief')"></dt><dd>{{ truncatewords(c.card_description, 30) }}</dd></template>
            <template v-if="c.brief.evidence"><dt v-html="t('ui.evidence', 'Evidence')"></dt><dd>{{ truncatewords(c.brief.evidence, 30) }}</dd></template>
            <template v-if="c.brief.solution"><dt v-html="t('ui.solved', 'Solved')"></dt><dd>{{ truncatewords(c.brief.solution, 30) }}</dd></template>
            <template v-if="c.brief.result"><dt class="is-result" v-html="t('ui.result', 'Result')"></dt><dd>{{ truncatewords(c.brief.result, 20) }}</dd></template>
          </dl>
          <a v-if="c.has_page" class="xb-open" :href="c.card_link" v-html="t('ui.open_full_case_file', 'Open full case file')"></a>
          <p v-else class="xb-meta" v-html="t('ui.the_report_for_this_case_is_not_written_yet', 'The report for this case is not written yet.')"></p>
        </article>
      </aside>
    </div>
  </div>
</template>
