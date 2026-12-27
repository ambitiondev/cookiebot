<script setup lang="ts">
useHead({
  script: [
    { src: "https://tracker.test/page.js" },
    { src: "https://tracker.test/page-critical.js", tagPriority: "critical" },
  ],
});

const count = ref(0);
</script>

<template>
  <div>
    <button data-testid="count" @click="count++">{{ count }}</button>
    <NuxtLink data-testid="to-about" to="/about">About</NuxtLink>
  </div>
</template>
