/**
 * `claude-code-privacy-guard status` — print guard state and lifetime stats.
 */

import * as fs from 'fs';
import * as path from 'path';
import { ConfigLoader } from '../config/loader.js';
import { getCacheDir } from '../hook/setup.js';
import { StatsFile } from '../hook/stats.js';

function readStats(cacheDir: string): StatsFile | null {
  try {
    const raw = fs.readFileSync(path.join(cacheDir, 'stats.json'), 'utf-8');
    return JSON.parse(raw) as StatsFile;
  } catch {
    return null;
  }
}

export function showStatus(): void {
  const configPath = ConfigLoader.findConfig();
  const config = new ConfigLoader(configPath ?? undefined).getConfig();
  const cacheDir = getCacheDir();
  const stats = readStats(cacheDir);

  const enabled = config.enabled !== false;
  const mode = config.mode ?? 'block';

  console.log('\n🛡️  Privacy Guard\n');
  console.log(`  Status  : ${enabled ? '✅ Active' : '⚠️  Disabled'}`);
  console.log(`  Mode    : ${mode}`);
  console.log(`  Config  : ${configPath ?? 'none (defaults)'}`);

  if (stats?.global && stats.global.totalPrompts > 0) {
    const g = stats.global;
    console.log('\n  Lifetime detections:');
    console.log(`    Prompts scanned : ${g.totalPrompts}`);
    console.log(`    Findings caught : ${g.totalFindings}`);

    const cats = Object.entries(g.byCategory).sort((a, b) => (b[1] as number) - (a[1] as number));
    if (cats.length > 0) {
      console.log('\n    By category:');
      for (const [cat, count] of cats) {
        console.log(`      ${cat.padEnd(18)} ${count}`);
      }
    }
  } else {
    console.log('\n  No detections recorded yet.');
  }

  console.log('\n  Allowlists:');
  console.log(`    Domains  : ${config.allowedDomains.length}`);
  console.log(`    Values   : ${config.allowedValues.length}`);
  console.log(`    Patterns : ${config.allowedPatterns.length}`);
  console.log(`    Disabled rules: ${config.disabledRules.length}`);
  console.log('');
}
