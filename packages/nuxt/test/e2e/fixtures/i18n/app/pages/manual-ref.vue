<script setup lang="ts">
const culture = ref("de");
const { consentBanner } = useCookiebot({ culture });

consentBanner();
</script>

<template>
  <div>
    <button data-testid="change" @click="culture = 'fr'">Change</button>
    <LocaleLinks />
  </div>
</template>
