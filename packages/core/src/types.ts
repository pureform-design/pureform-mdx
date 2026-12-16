/**
 * All standard HTML elements Markdown + GFM (remark-gfm) can emit.
 *
 * In Solid with `jsx: true`, every element in this list must be mapped to a real
 * component function in the MDX component map so `<_components.tag>` renders properly.
 */
export const MDX_HTML_TAGS = [
    "a",
    "abbr",
    "blockquote",
    "br",
    "code",
    "del",
    "div",
    "em",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "img",
    "input",
    "kbd",
    "li",
    "mark",
    "ol",
    "p",
    "pre",
    "small",
    "span",
    "strong",
    "sub",
    "sup",
    "table",
    "tbody",
    "td",
    "tfoot",
    "th",
    "thead",
    "tr",
    "ul",
] as const;

export type MdxHtmlTag = (typeof MDX_HTML_TAGS)[number];

export type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/** Material 3 text style names from pureform's typography contract. */
export type PureformTextStyle =
    | "displayLarge"
    | "displayMedium"
    | "displaySmall"
    | "headlineLarge"
    | "headlineMedium"
    | "headlineSmall"
    | "titleLarge"
    | "titleMedium"
    | "titleSmall"
    | "bodyLarge"
    | "bodyMedium"
    | "bodySmall"
    | "labelLarge"
    | "labelMedium"
    | "labelSmall"
    | (string & {});

/** Maps each heading level to its default pureform `Text` `textStyle`. */
export type HeadingTextStyles = Record<HeadingLevel, PureformTextStyle>;

/** Default Material 3 typography hierarchy for Markdown headings. */
export const DEFAULT_HEADING_TEXT_STYLES: Readonly<HeadingTextStyles> =
    Object.freeze({
        h1: "displaySmall",
        h2: "headlineMedium",
        h3: "headlineSmall",
        h4: "titleLarge",
        h5: "titleMedium",
        h6: "titleSmall",
    });

/** Semantic tones for docs Callout / admonition components. */
export type CalloutTone = "note" | "info" | "tip" | "warning" | "danger";

/** GitHub-flavored Markdown alert types (`> [!NOTE]`, `> [!TIP]`, etc.). */
export type GitHubAlertType =
    | "NOTE"
    | "TIP"
    | "IMPORTANT"
    | "WARNING"
    | "CAUTION";

/** Maps GitHub alert keywords to pureform-mdx `CalloutTone` values. */
export const GITHUB_ALERT_TONES: Readonly<
    Record<GitHubAlertType, CalloutTone>
> = Object.freeze({
    NOTE: "note",
    TIP: "tip",
    IMPORTANT: "info",
    WARNING: "warning",
    CAUTION: "danger",
});

/** A single heading entry extracted at compile time for a document's Table of Contents. */
export interface TocEntry {
    readonly id: string;
    readonly title: string;
    readonly depth: number;
}

/** Parsed metadata from a fenced code block (e.g. ```ts title="app.ts" tab="Bun" {1,3-5} showLineNumbers). */
export interface CodeBlockMeta {
    readonly language?: string | undefined;
    readonly title?: string | undefined;
    readonly tab?: string | undefined;
    readonly highlightLines?: readonly number[] | undefined;
    readonly showLineNumbers?: boolean | undefined;
}

/** Shared configuration options for `createMdxComponents` across Solid and React. */
export interface BaseMdxComponentOptions {
    /** Override the Material 3 `textStyle` used for any heading level (`h1`–`h6`). */
    readonly headings?: Partial<HeadingTextStyles> | undefined;
    /** Override the Material 3 `textStyle` used for body paragraphs (`p`). Defaults to `"bodyLarge"`. */
    readonly paragraphTextStyle?: PureformTextStyle | undefined;
    /** Render clickable `#` anchor links inside headings that have an `id`. Defaults to `true`. */
    readonly headingAnchors?: boolean | undefined;
    /** Show a pureform `CopyButton` on fenced code blocks (`<pre>`). Defaults to `true`. */
    readonly copyButton?: boolean | undefined;
    /** Open external links (`http:`, `https:`, `mailto:`) in a new tab with `rel="noopener noreferrer"`. Defaults to `true`. */
    readonly externalLinksNewTab?: boolean | undefined;
    /** Render striped rows on Markdown tables. Defaults to `false`. */
    readonly stripedTables?: boolean | undefined;
    /** Allow GFM task list checkboxes (`- [x] ...`) to be toggled interactively. Defaults to `false` (matches standard GFM `disabled` behavior). */
    readonly interactiveTaskLists?: boolean | undefined;
}
