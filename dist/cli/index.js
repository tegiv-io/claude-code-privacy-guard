#!/usr/bin/env node
/**
 * claude-code-privacy-guard CLI
 *
 * Commands:
 *   rules          Open the web UI to manage detection rules and allowlists
 *   status         Show guard state, mode, and lifetime detection counts
 *   stats          Detailed breakdown of detections by rule and category
 *   scan <file>    Scan a file for sensitive data (exit 1 if found — CI-safe)
 */
import { startRulesServer } from './server.js';
import { showStatus } from './status.js';
import { showStats } from './stats-cmd.js';
import { scanFile } from './scan-cmd.js';
const [, , command, ...rest] = process.argv;
const HELP = `
Usage: claude-code-privacy-guard <command> [args]

Commands:
  rules            Open the rules & allowlist editor in your browser
  status           Show current guard status and lifetime detection summary
  stats            Detailed detection breakdown by rule and category
  scan <file>      Scan a file for secrets/PII  (exits 1 when findings found)

Examples:
  npx claude-code-privacy-guard rules
  npx claude-code-privacy-guard status
  npx claude-code-privacy-guard scan .env
  npx claude-code-privacy-guard scan src/config.ts
`.trim();
switch (command) {
    case 'rules':
    case undefined:
        startRulesServer().catch((error) => {
            console.error('Failed to start rules editor:', error);
            process.exit(1);
        });
        break;
    case 'status':
        showStatus();
        break;
    case 'stats':
        showStats();
        break;
    case 'scan':
        scanFile(rest[0]);
        break;
    case '--help':
    case '-h':
    case 'help':
        console.log(HELP);
        break;
    default:
        console.error(`Unknown command: ${command}\n\n${HELP}`);
        process.exit(1);
}
