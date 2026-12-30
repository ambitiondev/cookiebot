import "../shared/env.mjs";

export default {
  agentRules: false,
  experimental: { agentUpgrade: false },
  redirects: () => [{ source: "/", destination: "/en", permanent: false }],
};
