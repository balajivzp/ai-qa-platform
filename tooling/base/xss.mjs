// Browser-side injection sinks (REACT 18.2, VUE 20; SECURITY.md 6.3). Core ESLint rules only, no extra package.
// `XSS_SYNTAX` is a list for `no-restricted-syntax`: a layer that sets that rule itself must spread it in, because a later
// block replaces an earlier one for the same file (see nextjs/eslint.config.mjs). Every use needs a described disable
// (`// eslint-disable-next-line no-restricted-syntax -- why this value is safe`), which the base already requires.
export const XSS_SYNTAX = [
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: 'dangerouslySetInnerHTML only with HTML the app built or a sanitiser cleaned, and a described disable (REACT 18.2).',
  },
  {
    selector: 'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]',
    message: 'Writing innerHTML or outerHTML skips escaping. Use textContent or the framework (SECURITY.md 6.3).',
  },
  {
    selector: 'CallExpression[callee.property.name=/^(insertAdjacentHTML|writeln)$/]',
    message: 'insertAdjacentHTML and document.writeln write raw HTML (SECURITY.md 6.3).',
  },
  {
    selector: "CallExpression[callee.object.name='document'][callee.property.name='write']",
    message: 'document.write writes raw HTML (SECURITY.md 6.3).',
  },
]

/** A config block for browser code: the sinks above, and `javascript:` URLs. */
export function xssBlock(files = ['**/*.{ts,tsx,js,jsx,vue}']) {
  return {
    files,
    ignores: ['**/*.{test,spec}.*', 'test/**', 'e2e/**'],
    rules: { 'no-restricted-syntax': ['error', ...XSS_SYNTAX], 'no-script-url': 'error' },
  }
}
