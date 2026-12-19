/** Conventional Commits, enforced locally (lefthook commit-msg) and in CI. */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      ['api', 'contracts', 'mobile', 'infra', 'ci', 'deps', 'docs', 'repo'],
    ],
  },
};
