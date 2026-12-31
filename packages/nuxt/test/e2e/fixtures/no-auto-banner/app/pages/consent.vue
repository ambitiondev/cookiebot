<script setup lang="ts">
const consent = useCookiebotConsent();
</script>

<template>
  <p data-testid="consent">
    {{ consent.hasResponse }} {{ consent.statistics }}
  </p>
</template>
