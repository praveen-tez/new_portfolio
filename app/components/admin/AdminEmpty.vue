<script setup lang="ts">
// Friendly empty state: a small illustration, an optional title, then whatever text/buttons go in the slot.
withDefaults(defineProps<{ art?: 'inbox' | 'chart' | 'list' | 'projects' | 'pages' | 'blocks' | 'search' | 'clear' | 'error' | 'generic'; title?: string; bare?: boolean }>(), { art: 'generic', title: '', bare: false })
</script>

<template>
  <div class="empty" :class="{ 'empty-bare': bare }">
    <svg class="empty-art" viewBox="0 0 160 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <ellipse cx="80" cy="108" rx="48" ry="6" class="e-ground" />

      <template v-if="art === 'inbox'">
        <rect x="56" y="14" width="48" height="36" rx="5" class="e-paper" />
        <path d="M65 26h30M65 34h20" class="e-line" />
        <path d="M32 66 48 40h64l16 26v26a7 7 0 0 1-7 7H39a7 7 0 0 1-7-7Z" class="e-body" />
        <path d="M32 66h32a16 16 0 0 0 32 0h32" class="e-line" />
        <circle cx="122" cy="22" r="3" class="e-accent-fill" /><path d="M134 40v8M130 44h8" class="e-accent" />
      </template>

      <template v-else-if="art === 'chart'">
        <path d="M28 20v78h108" class="e-line" />
        <path d="M28 78h108M28 58h108M28 38h108" class="e-grid" />
        <rect x="42" y="74" width="14" height="24" rx="3" class="e-body" />
        <rect x="66" y="62" width="14" height="36" rx="3" class="e-body" />
        <rect x="90" y="68" width="14" height="30" rx="3" class="e-body" />
        <rect x="114" y="50" width="14" height="48" rx="3" class="e-body" />
        <path d="M44 64 70 46l22 8 34-26" class="e-accent" /><circle cx="126" cy="28" r="4" class="e-accent-fill" />
      </template>

      <template v-else-if="art === 'list'">
        <rect x="30" y="16" width="100" height="22" rx="6" class="e-body" />
        <rect x="30" y="46" width="100" height="22" rx="6" class="e-body" />
        <rect x="30" y="76" width="100" height="22" rx="6" class="e-body e-dash" />
        <circle cx="44" cy="27" r="5" class="e-accent-fill" /><circle cx="44" cy="57" r="5" class="e-paper" /><circle cx="44" cy="87" r="5" class="e-paper" />
        <path d="M58 27h48M58 57h38M58 87h28" class="e-line" />
      </template>

      <template v-else-if="art === 'projects'">
        <rect x="22" y="26" width="62" height="64" rx="8" class="e-body" transform="rotate(-6 53 58)" />
        <rect x="76" y="22" width="62" height="70" rx="8" class="e-paper" transform="rotate(5 107 57)" />
        <g transform="rotate(5 107 57)">
          <rect x="84" y="30" width="46" height="30" rx="4" class="e-body" />
          <path d="m88 56 12-14 8 9 7-6 13 11" class="e-line" /><circle cx="119" cy="39" r="3.5" class="e-accent-fill" />
          <path d="M84 70h34M84 79h22" class="e-line" />
        </g>
        <path d="M28 98h0" class="e-line" />
      </template>

      <template v-else-if="art === 'pages'">
        <path d="M40 18h42l16 16v62a5 5 0 0 1-5 5H40a5 5 0 0 1-5-5V23a5 5 0 0 1 5-5Z" class="e-body" transform="translate(-4 0)" />
        <path d="M70 18v14a4 4 0 0 0 4 4h14" class="e-line" transform="translate(8 0)" />
        <g transform="translate(26 8)">
          <path d="M40 18h42l16 16v62a5 5 0 0 1-5 5H40a5 5 0 0 1-5-5V23a5 5 0 0 1 5-5Z" class="e-paper" transform="translate(-4 0)" />
          <path d="M78 18v14a4 4 0 0 0 4 4h14" class="e-line" />
          <path d="M48 52h34M48 62h34M48 72h20" class="e-line" /><circle cx="52" cy="40" r="3.5" class="e-accent-fill" />
        </g>
      </template>

      <template v-else-if="art === 'blocks'">
        <rect x="34" y="14" width="92" height="22" rx="6" class="e-body" /><path d="M46 25h44" class="e-line" />
        <rect x="34" y="44" width="92" height="22" rx="6" class="e-body" /><path d="M46 55h30" class="e-line" />
        <rect x="34" y="74" width="92" height="24" rx="6" class="e-body e-dash" />
        <circle cx="80" cy="86" r="8" class="e-accent-fill" /><path d="M80 82v8M76 86h8" class="e-ink" />
      </template>

      <template v-else-if="art === 'search'">
        <circle cx="72" cy="54" r="26" class="e-paper" /><circle cx="72" cy="54" r="18" class="e-body" />
        <path d="m92 74 24 24" class="e-handle" />
        <path d="M64 54h16" class="e-accent" />
        <circle cx="120" cy="26" r="3" class="e-accent-fill" /><circle cx="36" cy="30" r="2.5" class="e-line-fill" />
      </template>

      <template v-else-if="art === 'clear'">
        <circle cx="80" cy="56" r="36" class="e-body" /><circle cx="80" cy="56" r="26" class="e-paper" />
        <path d="m68 57 9 9 16-18" class="e-accent e-thick" />
        <circle cx="34" cy="28" r="3" class="e-accent-fill" /><circle cx="130" cy="36" r="2.5" class="e-line-fill" /><path d="M126 76v8M122 80h8" class="e-line" />
      </template>

      <template v-else-if="art === 'error'">
        <path d="M80 18 134 98H26Z" class="e-body" />
        <path d="M80 48v26" class="e-accent e-thick" /><circle cx="80" cy="86" r="3.5" class="e-accent-fill" />
        <circle cx="30" cy="34" r="3" class="e-line-fill" /><circle cx="132" cy="30" r="2.5" class="e-accent-fill" />
      </template>

      <template v-else>
        <path d="M32 44 80 24l48 20v44L80 108 32 88Z" class="e-body" />
        <path d="M32 44 80 64l48-20M80 64v44" class="e-line" />
        <circle cx="120" cy="20" r="3" class="e-accent-fill" /><path d="M34 22v8M30 26h8" class="e-accent" />
      </template>
    </svg>
    <h3 v-if="title">{{ title }}</h3>
    <slot />
  </div>
</template>

<style>
.empty-art { width: 148px; height: auto; margin-bottom: 8px; overflow: visible; }
.empty-art .e-ground { fill: var(--line); opacity: .55; stroke: none; }
.empty-art .e-body { fill: var(--raised); stroke: var(--line-strong); stroke-width: 1.6; }
.empty-art .e-paper { fill: var(--surface); stroke: var(--line-strong); stroke-width: 1.6; }
.empty-art .e-dash { stroke-dasharray: 4 5; fill: transparent; }
.empty-art .e-line { stroke: var(--faint); stroke-width: 1.8; fill: none; }
.empty-art .e-line-fill { fill: var(--faint); stroke: none; }
.empty-art .e-grid { stroke: var(--line); stroke-width: 1; stroke-dasharray: 3 5; }
.empty-art .e-handle { stroke: var(--line-strong); stroke-width: 7; }
.empty-art .e-accent { stroke: var(--accent); stroke-width: 2.4; fill: none; }
.empty-art .e-thick { stroke-width: 4; }
.empty-art .e-accent-fill { fill: var(--accent); stroke: none; }
.empty-art .e-ink { stroke: var(--accent-ink); stroke-width: 2; fill: none; }
.empty-bare { border: 0; background: none; padding: 12px; }
.empty-bare .empty-art { width: 96px; }
</style>
