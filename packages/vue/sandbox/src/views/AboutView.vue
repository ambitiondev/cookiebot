<script setup lang="ts">
// Vendor
import { useCookiebot } from "../../../src/cookiebot";
import { onMounted, useTemplateRef, watch } from "vue";
import { locale } from "../locale";

// Refs
const cookieDeclarationRef = useTemplateRef("cookie-declaration");

// Composable
const { cookieDeclaration, destroyCookieDeclaration } = useCookiebot({
  consentmode: "disabled",
  culture: locale,
  level: "implied",
});

onMounted(() => {
  cookieDeclaration(cookieDeclarationRef);
});

watch(locale, async () => {
  await destroyCookieDeclaration(cookieDeclarationRef);
  await cookieDeclaration(cookieDeclarationRef);
});
</script>

<template>
  <div ref="cookie-declaration"></div>
</template>
