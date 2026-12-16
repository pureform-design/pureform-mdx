const EXTERNAL_PROTOCOL_RE = /^(?:https?:|mailto:|tel:|\/\/)/i;

/** Returns `true` when `href` points to an external URL or protocol. */
export function isExternalHref(href: string | undefined): boolean {
    if (!href) return false;
    return EXTERNAL_PROTOCOL_RE.test(href.trim());
}

/**
 * Converts heading text into a clean URL-safe anchor slug.
 *
 * Example: `"Getting Started (v2.0)!"` -> `"getting-started-v20"`.
 */
export function slugifyHeading(text: string): string {
    return text
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

/**
 * Stateful slugger that guarantees unique heading IDs within a single document.
 * Duplicate headings receive `-1`, `-2`, ... suffixes (matching GitHub / rehype-slug).
 */
export function createHeadingSlugger(): { slug: (text: string) => string } {
    const counts = new Map<string, number>();
    return {
        slug(text: string): string {
            const base = slugifyHeading(text) || "section";
            const seen = counts.get(base) ?? 0;
            counts.set(base, seen + 1);
            return seen === 0 ? base : `${base}-${seen}`;
        },
    };
}
