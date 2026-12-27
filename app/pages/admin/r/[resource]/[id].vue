<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const route = useRoute()
</script>
<template><AdminResourceForm :key="String(route.params.resource) + route.params.id" :resource="String(route.params.resource)" :id="String(route.params.id)" /></template>
