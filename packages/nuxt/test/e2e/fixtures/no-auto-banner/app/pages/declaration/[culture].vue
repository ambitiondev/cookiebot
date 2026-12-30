<script setup lang="ts">
// Both pages are visible for a moment, because the transition has no "out-in"
definePageMeta({ pageTransition: { mode: "default", duration: 300 } });

const culture = useRoute().params.culture as string;
const declaration = useTemplateRef<HTMLElement>("declaration");
const { cookieDeclaration } = useCookiebot({ culture });

onMounted(() => cookieDeclaration(declaration));
</script>

<template>
  <div :data-testid="`page-${culture}`">
    <NuxtLink data-testid="to-en" to="/declaration/en">English</NuxtLink>
    <div ref="declaration" />
  </div>
</template>
