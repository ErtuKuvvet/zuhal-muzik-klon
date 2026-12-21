<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Giriş Yap | Akor Müzik', description: 'Akor Müzik hesabınıza güvenle giriş yapın.' })
</script>

<template>
  <AuthForms initial-mode="login" />
</template>
