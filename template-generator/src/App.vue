<template>
  <header></header>

  <main>
    <Profile :profile="data" />
  </main>
</template>

<script setup lang="ts">
import Profile from "./components/Profile.vue";

// @ts-ignore
const data = window.__INITIAL_DATA__;
</script>
