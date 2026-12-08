/**
 * `claude-code-privacy-guard scan <file>` — scan a file for sensitive data.
 *
 * Exits 0 when clean, 1 when findings are present — so it works in CI and
 * git pre-commit hooks without any extra wrapper.
 */
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { ConfigLoader } from '../config/loader.js';
import { buildScanner, readPluginVersion } from '../hook/setup.js';
import { maskMatch } from '../hook/response.js';
const SEVERITY_LABEL = {
    critical: '🔴 CRITICAL',
    high: '🟠 HIGH    ',
    medium: '🟡 MEDIUM  ',
    low: '🔵 LOW     ',
};
export function scanFile(filePath) {
    if (!filePath) {
        console.error('Usage: claude-code-privacy-guard scan <file>');
        process.exit(2);
    }
    const absPath = path.resolve(filePath);
    if (!fs.existsSync(absPath)) {
        console.error(`File not found: ${absPath}`);
        process.exit(2);
    }
    let content;
    try {
        content = fs.readFileSync(absPath, 'utf-8');
    }
    catch (err) {
        console.error(`Cannot read file: ${err.message}`);
        process.exit(2);
    }
    const configPath = ConfigLoader.findConfig();
    const config = new ConfigLoader(configPath ?? undefined).getConfig();
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const scanner = buildScanner({
        config,
        configPath: configPath ?? null,
        defaultRulesPath: path.resolve(__dirname, '../../data/gitleaks-rules.json'),
        version: readPluginVersion(path.resolve(__dirname, '../../package.json')),
    });
    const result = scanner.scan(content);
    if (result.findings.length === 0) {
        console.log(`✅  ${filePath} — no sensitive data found.`);
        process.exit(0);
    }
    console.log(`\n🛡️  ${filePath} — ${result.findings.length} finding(s)  [Risk: ${result.riskScore}/100]\n`);
    for (const f of result.findings) {
        const label = SEVERITY_LABEL[f.severity] ?? f.severity.toUpperCase();
        console.log(`  ${label}  ${f.title}`);
        console.log(`             Rule : ${f.ruleId}`);
        console.log(`             Match: ${maskMatch(f.match)}`);
        console.log('');
    }
    console.log('  Remove or redact the values above before sharing this file.\n');
    process.exit(1);
}
