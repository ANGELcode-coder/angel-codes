/**
 * Strip common Markdown so API excerpts render as plain text.
 * Underscores inside snake_case identifiers are preserved.
 */
export function stripMarkdown(input: string): string {
  return input
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/`{1,3}[^`]*`{1,3}/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*~]{1,3}/g, "")
    .replace(/(^|[^A-Za-z0-9])_{1,3}([^_\n]+?)_{1,3}(?![A-Za-z0-9])/g, "$1$2")
    .replace(/^\s*[-+>]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}
