export default defineNuxtPlugin(() => {
  const consent = useCookiebotConsent();

  watch(
    () => consent.value.statistics,
    (isAllowed) => {
      if (isAllowed) console.log("Plugin starts analytics");
    },
    { immediate: true },
  );
});
