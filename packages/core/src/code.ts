import type { CodeBlockMeta } from "./types";

const LANGUAGE_CLASS_RE = /(?:^|\s)(?:language|lang)-([^\s]+)/;
const TITLE_META_RE =
    /(?:^|\s)(?:title|filename)=("([^"]+)"|'([^']+)'|([^\s]+))/;
const TAB_META_RE = /(?:^|\s)tab=("([^"]+)"|'([^']+)'|([^\s]+))/;
const HIGHLIGHT_META_RE = /\{([0-9,\-\s]+)\}/;
const LINE_NUMBERS_RE = /(?:^|\s)showLineNumbers(?:\s|$)/;

/** Extracts the programming language name from a `class` / `className` string or token list. */
export function extractLanguageFromClassName(
    className: string | readonly string[] | undefined,
): string | undefined {
    if (!className) return undefined;
    const joined: string = Array.isArray(className)
        ? className.join(" ")
        : (className as string);
    const match = LANGUAGE_CLASS_RE.exec(joined);
    return match?.[1];
}

/**
 * Expands a line-range specification such as `"1, 3-5, 8"` into a sorted,
 * deduplicated list of 1-based line numbers.
 */
export function parseLineRange(spec: string): number[] {
    const lines = new Set<number>();
    for (const part of spec.split(",")) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        if (trimmed.includes("-")) {
            const [startRaw, endRaw] = trimmed.split("-");
            const start = Number.parseInt(startRaw ?? "", 10);
            const end = Number.parseInt(endRaw ?? "", 10);
            if (
                Number.isFinite(start) &&
                Number.isFinite(end) &&
                start > 0 &&
                end >= start
            ) {
                for (let line = start; line <= end; line++) {
                    lines.add(line);
                }
            }
        } else {
            const line = Number.parseInt(trimmed, 10);
            if (Number.isFinite(line) && line > 0) {
                lines.add(line);
            }
        }
    }
    return [...lines].sort((a, b) => a - b);
}

/**
 * Parses fenced code block metadata strings such as:
 * `title="vite.config.ts" {2,4-6} showLineNumbers`
 */
export function parseCodeMeta(
    meta: string | undefined,
    language?: string,
): CodeBlockMeta {
    if (!meta) {
        return language ? { language } : {};
    }
    const titleMatch = TITLE_META_RE.exec(meta);
    const title = titleMatch?.[2] ?? titleMatch?.[3] ?? titleMatch?.[4];
    const tabMatch = TAB_META_RE.exec(meta);
    const tab = tabMatch?.[2] ?? tabMatch?.[3] ?? tabMatch?.[4];
    const highlightMatch = HIGHLIGHT_META_RE.exec(meta);
    const highlightLines = highlightMatch?.[1]
        ? parseLineRange(highlightMatch[1])
        : undefined;
    const showLineNumbers = LINE_NUMBERS_RE.test(meta) || undefined;

    return {
        ...(language ? { language } : {}),
        ...(title ? { title } : {}),
        ...(tab ? { tab } : {}),
        ...(highlightLines && highlightLines.length > 0
            ? { highlightLines }
            : {}),
        ...(showLineNumbers ? { showLineNumbers } : {}),
    };
}
