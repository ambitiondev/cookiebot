<script setup lang="ts">
import { useCookiebot } from "@ambitiondev/vue-cookiebot";
import { onMounted, ref, watchEffect } from "vue";

import CookieDeclaration from "./CookieDeclaration.vue";

const CATEGORIES = ["preferences", "statistics", "marketing"];

const language = ref("en");
const page = ref("home");
/** Names of the scripts that ran */
const ranScripts = ref<string[]>([]);

// Lets the banner of the Vite plugin follow the language of the page
const { consentBanner, destroyConsentBanner, renew, resetConsentBanner } =
  useCookiebot();

/** Tells the app that it ran, with the name of the page and category */
const getCode = (category: string) =>
  `window.dispatchEvent(new CustomEvent("scriptran", { detail: "${page.value}: ${category}" }));`;

watchEffect(() => {
  document.documentElement.lang = language.value;
  document.title = `${page.value === "home" ? "Home" : "Cookies"} - Vue + Vite sandbox`;
});

onMounted(() => {
  window.addEventListener("scriptran", (event) => {
    ranScripts.value.push((event as CustomEvent<string>).detail);
  });
});
</script>

<template>
  <nav lang="en">
    <strong>Vue + Vite ({{ language }})</strong>
    <button type="button" @click="page = 'home'">Home</button>
    <button type="button" @click="page = 'cookies'">Cookies</button>
    <button type="button" @click="language = 'en'">English</button>
    <button type="button" lang="nl" @click="language = 'nl'">Nederlands</button>
  </nav>
  <!-- The text is always in English, only Cookiebot follows the language -->
  <main lang="en">
    <h1>{{ page === "home" ? "Home" : "Cookies" }}</h1>
    <p>
      <button type="button" @click="renew">Change consent</button>{{ " " }}
      <button type="button" @click="resetConsentBanner">Reset banner</button
      >{{ " " }}
      <button type="button" @click="destroyConsentBanner">Destroy banner</button
      >{{ " " }}
      <button type="button" @click="consentBanner">Show banner</button>
    </p>
    <h2>Scripts that ran</h2>
    <div role="status">
      <p v-if="ranScripts.length === 0">None yet, they wait for consent.</p>
      <ul>
        <li v-for="(name, index) in ranScripts" :key="index">{{ name }}</li>
      </ul>
    </div>
    <!-- Cookiebot holds these back until their category is accepted -->
    <div :key="page">
      <component
        :is="'script'"
        v-for="category in CATEGORIES"
        :key="category"
        type="text/plain"
        :data-cookieconsent="category"
        v-text="getCode(category)"
      />
    </div>
    <CookieDeclaration v-if="page === 'cookies'" :lang="language" />
  </main>
</template>
