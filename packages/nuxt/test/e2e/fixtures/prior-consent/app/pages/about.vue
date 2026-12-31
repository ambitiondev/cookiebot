<script setup lang="ts">
useHead({
  script: [
    { src: "https://tracker.test/about.js" },
    {
      src: "https://tracker.test/about-marked.js",
      type: "text/plain",
      "data-cookieconsent": "marketing",
    },
  ],
});

const isOpen = ref(false);
</script>

<template>
  <div>
    <h1>About</h1>
    <button @click="isOpen = true">Show map</button>
    <component
      :is="'script'"
      v-if="isOpen"
      type="text/plain"
      data-cookieconsent="marketing"
      src="https://tracker.test/map.js"
    />
  </div>
</template>
