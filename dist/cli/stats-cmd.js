/**
 * `claude-code-privacy-guard stats` — print a detailed breakdown of everything
 * the guard has caught across all sessions.
 */
import * as fs from 'fs';
import * as path from 'path';
import { getCacheDir } from '../hook/setup.js';
function readStats(cacheDir) {
    try {
        const raw = fs.readFileSync(path.join(cacheDir, 'stats.json'), 'utf-8');
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
}
export function showStats() {
    const cacheDir = getCacheDir();
    const stats = readStats(cacheDir);
    if (!stats || stats.global.totalPrompts === 0) {
        console.log('\n🛡️  Privacy Guard — no detections recorded yet.\n');
        return;
    }
    const g = stats.global;
    console.log('\n🛡️  Privacy Guard — Detection Stats\n');
    console.log(`  Prompts scanned (all time): ${g.totalPrompts}`);
    console.log(`  Findings caught (all time): ${g.totalFindings}`);
    if (Object.keys(g.byCategory).length > 0) {
        console.log('\n  By category:');
        const cats = Object.entries(g.byCategory).sort((a, b) => b[1] - a[1]);
        for (const [cat, count] of cats) {
            const bar = '█'.repeat(Math.min(30, Math.round((count / g.totalFindings) * 30)));
            console.log(`    ${cat.padEnd(18)} ${String(count).padStart(5)}  ${bar}`);
        }
    }
    if (Object.keys(g.byRule).length > 0) {
        console.log('\n  Top rules triggered:');
        const rules = Object.entries(g.byRule)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);
        for (const [rule, count] of rules) {
            console.log(`    ${rule.padEnd(32)} ${count}`);
        }
    }
    // Active sessions (last 30 days)
    const activeSessions = Object.values(stats.sessions ?? {});
    if (activeSessions.length > 0) {
        console.log(`\n  Active sessions (last 30 days): ${activeSessions.length}`);
        const recent = activeSessions
            .sort((a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt))
            .slice(0, 5);
        for (const s of recent) {
            const date = new Date(s.lastUpdatedAt).toLocaleDateString();
            console.log(`    ${date}  prompts: ${s.totalPrompts}  findings: ${s.totalFindings}`);
        }
    }
    console.log('');
}
