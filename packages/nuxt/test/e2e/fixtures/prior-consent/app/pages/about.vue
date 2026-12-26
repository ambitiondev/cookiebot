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
</script>

<template>
  <h1>About</h1>
</template>
