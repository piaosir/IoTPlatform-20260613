<template>
  <router-view v-if="isScreen" />
  <MainLayout v-else />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MainLayout from './layout/MainLayout.vue'

const route = useRoute()
const isScreen = computed(() => route.meta.layout === 'screen')
</script>
