<script setup lang="ts">
definePageMeta({ layout: 'admin' })
</script>

<template>
  <AdminPage title="Add project" place="projects" :crumbs="[{ label: 'Projects', to: '/admin/projects/' }]" wide>
    <AdminSpecialProjectForm />
  </AdminPage>
</template>
