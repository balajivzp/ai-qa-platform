// REACT 22.6 / NODE 20.2 / NESTJS 25.4 (Must): one Prettier config, checked in CI with `prettier --check .`.
// The guidelines do not prescribe quotes, semicolons or width: these values match the guideline examples.
// A project may change them once, here. Import sorting is NOT done here: ESLint's simple-import-sort does it
// (see eslint.base.mjs) so a wrong order fails the lint gate.
/** @type {import('prettier').Config} */
export default {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
}
