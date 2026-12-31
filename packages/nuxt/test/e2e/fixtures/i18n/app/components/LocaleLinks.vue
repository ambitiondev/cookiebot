<script setup lang="ts">
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();
</script>

<template>
  <nav>
    <NuxtLink data-testid="en" :to="switchLocalePath('en')">English</NuxtLink>
    <NuxtLink data-testid="nl" :to="switchLocalePath('nl')">Nederlands</NuxtLink>
    <NuxtLink data-testid="other" :to="localePath('/other')">Other</NuxtLink>
    <NuxtLink data-testid="manual-ref" :to="localePath('/manual-ref')"
      >Ref</NuxtLink
    >
    <NuxtLink data-testid="manual-culture" :to="localePath('/manual-culture')"
      >Culture</NuxtLink
    >
  </nav>
</template>
