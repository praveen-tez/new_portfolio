<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const route = useRoute()
</script>
<template><AdminResourceList :resource="String(route.params.resource)" /></template>
