<script setup lang="ts">
const { consentBanner } = useCookiebot();

consentBanner();
</script>

<template>
  <p>Calls consentBanner() while the banner is also shown automatically</p>
</template>
