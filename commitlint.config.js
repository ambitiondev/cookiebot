export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      ["feat", "fix", "chore", "refactor", "test", "docs", "ci", "perf"],
    ],
    "scope-empty": [2, "never"],
    "header-max-length": [2, "always", 100],
  },
};
