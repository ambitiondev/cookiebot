<script setup lang="ts">
const declaration = useTemplateRef<HTMLElement>("declaration");
const { cookieDeclaration } = useCookiebot();

onMounted(() => {
  cookieDeclaration(declaration);
});
</script>

<template>
  <div ref="declaration" data-testid="declaration" />
</template>
