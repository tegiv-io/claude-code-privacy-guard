/**
 * `claude-code-privacy-guard scan <file>` — scan a file for sensitive data.
 *
 * Exits 0 when clean, 1 when findings are present — so it works in CI and
 * git pre-commit hooks without any extra wrapper.
 */
export declare function scanFile(filePath: string): void;
