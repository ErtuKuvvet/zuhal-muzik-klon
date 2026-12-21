<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Üye Ol | Akor Müzik', description: 'Akor Müzik üyeliğinizi oluşturun.' })
</script>

<template>
  <AuthForms initial-mode="register" />
</template>
