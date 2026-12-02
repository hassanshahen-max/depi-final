// ESM loader for `npm test`: Vite source files import each other without a
// file extension (e.g. `from '../data/mockData'`), which plain Node ESM
// cannot resolve. This loader tries `.js` then `.jsx` for extensionless
// relative imports. It is only used by the test runner, never by src/.
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z]+$/.test(specifier)) {
    const parentPath = fileURLToPath(context.parentURL);
    const base = path.resolve(path.dirname(parentPath), specifier);
    for (const ext of ['.js', '.jsx']) {
      if (existsSync(base + ext)) {
        return { url: pathToFileURL(base + ext).href, shortCircuit: true };
      }
    }
    const indexJs = path.join(base, 'index.js');
    if (existsSync(indexJs)) {
      return { url: pathToFileURL(indexJs).href, shortCircuit: true };
    }
  }
  return nextResolve(specifier, context);
}
