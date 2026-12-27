import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

// Use DeArrow's own free build setting. Preserve custom server URLs and
// restore the developer's exact config, including on a failed build.
export function withFreeBuild(dir, build) {
  const file = join(dir, 'config.json');
  const previous = existsSync(file) ? readFileSync(file) : null;
  const config = JSON.parse(previous ?? readFileSync(file + '.example'));
  const source = readFileSync(join(dir, 'src/background.ts'), 'utf8');
  if (!source.includes('!CompileConfig["freeAccess"]')) {
    throw Error('Review upstream freeAccess support before building');
  }
  writeFileSync(file, JSON.stringify({...config, freeAccess:true}, null, 2));
  try {
    build();
  } finally {
    if (previous) writeFileSync(file, previous);
    else unlinkSync(file);
  }
}
