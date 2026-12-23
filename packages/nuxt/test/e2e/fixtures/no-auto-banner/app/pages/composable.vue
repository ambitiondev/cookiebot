<script setup lang="ts">
const declaration = useTemplateRef<HTMLElement>("declaration");
const error = ref("");

const {
  consentBanner,
  cookieDeclaration,
  destroyConsentBanner,
  destroyCookieDeclaration,
  renew,
  resetConsentBanner,
} = useCookiebot();

async function run(action: () => unknown) {
  error.value = "";

  try {
    await action();
  } catch (e) {
    error.value = (e as Error).message;
  }
}
</script>

<template>
  <div>
    <button data-testid="show-banner" @click="run(consentBanner)">
      Show banner
    </button>
    <button data-testid="destroy-banner" @click="run(destroyConsentBanner)">
      Destroy banner
    </button>
    <button data-testid="reset-banner" @click="run(resetConsentBanner)">
      Reset banner
    </button>
    <button data-testid="renew" @click="run(renew)">Renew</button>
    <button
      data-testid="show-declaration"
      @click="run(() => cookieDeclaration(declaration))"
    >
      Show declaration
    </button>
    <button
      data-testid="show-declaration-without-element"
      @click="run(() => cookieDeclaration(null))"
    >
      Show declaration without element
    </button>
    <button
      data-testid="destroy-declaration"
      @click="run(() => destroyCookieDeclaration(declaration))"
    >
      Destroy declaration
    </button>
    <NuxtLink data-testid="home" to="/">Home</NuxtLink>
    <p data-testid="error">{{ error }}</p>
    <div ref="declaration" data-testid="declaration" />
  </div>
</template>
