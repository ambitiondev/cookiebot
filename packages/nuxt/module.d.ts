declare module "#cookiebot-options" {
  // Points to the source, so checking types doesn't need a build first
  const pluginOptions: import("./src/module").ResolvedModuleOptions;
  export = pluginOptions;
}
