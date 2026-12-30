<script setup lang="ts">
const { consentBanner, resetConsentBanner } = useCookiebot();

consentBanner();
</script>

<template>
  <div>
    <button data-testid="reset" @click="resetConsentBanner">Reset</button>
    <LocaleLinks />
  </div>
</template>
