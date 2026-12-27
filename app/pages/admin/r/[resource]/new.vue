<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const route = useRoute()
</script>
<template><AdminResourceForm :key="String(route.params.resource)" :resource="String(route.params.resource)" /></template>
