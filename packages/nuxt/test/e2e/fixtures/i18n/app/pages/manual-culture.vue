<script setup lang="ts">
const { consentBanner } = useCookiebot({ culture: "de" });

consentBanner();
</script>

<template>
  <LocaleLinks />
</template>
