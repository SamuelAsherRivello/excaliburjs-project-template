import { createRequire } from 'node:module';

// TypeDoc 0.26 is CommonJS; use its exact resolved module instance.
const require = createRequire(import.meta.url);
const typedocRequire = createRequire(require.resolve('typedoc'));
const { Minimatch } = typedocRequire('minimatch');

// TypeDoc 0.26 uses matchOne inside set.some() only for partial path
// traversal. Minimatch 11 made matchOne private; its public match() still
// implements partial matching over all pattern rows. Keep this migration
// scoped to the TypeDoc process and remove it once upstream uses that API.
export function load() {
  if (typeof Minimatch.prototype.matchOne === 'function') return;
  Object.defineProperty(Minimatch.prototype, 'matchOne', {
    configurable: true,
    value(parts, _row, partial) {
      if (!Array.isArray(parts) || partial !== true) {
        throw new Error('Unexpected TypeDoc matchOne call');
      }
      // The old call checks the pattern row before applying negation.
      return this.match(parts.join('/'), true) !== this.negate;
    },
  });
}
