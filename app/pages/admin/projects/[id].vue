<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const id = Number(useRoute().params.id)
</script>

<template>
  <AdminPage title="Edit project" crumb="Project details" place="projects" :crumbs="[{ label: 'Projects', to: '/admin/projects/' }]" wide>
    <AdminSpecialProjectForm :id="id" :key="id" />
  </AdminPage>
</template>
