<script setup lang="ts">
const language = useState("language", () => "nl-NL");
const hasOwnCulture = ref(false);
const declaration = useTemplateRef<HTMLElement>("declaration");
const { consentBanner, cookieDeclaration } = useCookiebot();
const own = useCookiebot({
  culture: computed(() => (hasOwnCulture.value ? "es" : "page")),
});

useHead({ htmlAttrs: { lang: language } });
onMounted(() => cookieDeclaration(declaration));
</script>

<template>
  <div>
    <button data-testid="de" @click="language = 'de-DE'">German</button>
    <button data-testid="own-culture" @click="hasOwnCulture = !hasOwnCulture">
      Own culture
    </button>
    <button data-testid="follow-own" @click="own.consentBanner()">
      Follow own culture
    </button>
    <button data-testid="show-banner" @click="consentBanner()">Banner</button>
    <NuxtLink data-testid="home" to="/">Home</NuxtLink>
    <div ref="declaration" />
  </div>
</template>
