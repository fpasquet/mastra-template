/**
 * @type {import('lint-staged').Configuration}
 */
export default {
  '*.{mjs,ts,md,json}': 'prettier --write',
  'src/**/*': 'eslint --fix',
};
