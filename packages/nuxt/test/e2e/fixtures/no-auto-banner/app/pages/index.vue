<template>
  <div>
    <h1>Nuxt Cookiebot Module</h1>
    <p>Auto Consent Banner is disabled</p>
    <NuxtLink data-testid="banner-default" to="/banner"
      >Banner default</NuxtLink
    >
    &nbsp;
    <NuxtLink data-testid="banner-culture" to="/banner-culture"
      >Banner with culture</NuxtLink
    >
    <iframe
      title="Video"
      data-cookieconsent="marketing"
      data-src="about:blank"
    />
  </div>
</template>
