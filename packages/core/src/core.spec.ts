import { describe, expect, it } from "vitest";

import * as core from "./index";
import {
    createHeadingSlugger,
    extractLanguageFromClassName,
    isExternalHref,
    mdxTokenVar,
    parseCodeMeta,
    parseLineRange,
    resolveMdxTokens,
    slugifyHeading,
} from "./index";

describe("links & slugs", () => {
    it("detects external hrefs", () => {
        expect(isExternalHref("https://example.com")).toBe(true);
        expect(isExternalHref("http://example.com")).toBe(true);
        expect(isExternalHref("mailto:test@example.com")).toBe(true);
        expect(isExternalHref("tel:+1234567890")).toBe(true);
        expect(isExternalHref("//cdn.example.com/a")).toBe(true);
        expect(isExternalHref("/docs/intro")).toBe(false);
        expect(isExternalHref("#section")).toBe(false);
        expect(isExternalHref("./relative")).toBe(false);
        expect(isExternalHref(undefined)).toBe(false);
    });

    it("slugifies heading text", () => {
        expect(slugifyHeading("Getting Started (v2.0)!")).toBe(
            "getting-started-v20",
        );
        expect(slugifyHeading("Café & Crème")).toBe("cafe-creme");
        expect(slugifyHeading("  Multiple   Spaces  ")).toBe("multiple-spaces");
    });

    it("deduplicates repeated heading slugs", () => {
        const slugger = createHeadingSlugger();
        expect(slugger.slug("Usage")).toBe("usage");
        expect(slugger.slug("Usage")).toBe("usage-1");
        expect(slugger.slug("Usage")).toBe("usage-2");
        expect(slugger.slug("!!!")).toBe("section");
    });
});

describe("code meta parsing", () => {
    it("extracts language from className", () => {
        expect(extractLanguageFromClassName("language-tsx")).toBe("tsx");
        expect(extractLanguageFromClassName(["hljs", "language-rust"])).toBe(
            "rust",
        );
        expect(extractLanguageFromClassName("lang-bash")).toBe("bash");
        expect(extractLanguageFromClassName("plain")).toBeUndefined();
    });

    it("parses line ranges", () => {
        expect(parseLineRange("1, 3-5, 2, 4")).toEqual([1, 2, 3, 4, 5]);
        expect(parseLineRange("")).toEqual([]);
    });

    it("parses fenced code block meta", () => {
        expect(
            parseCodeMeta(
                'title="vite.config.ts" {2,4-6} showLineNumbers',
                "ts",
            ),
        ).toEqual({
            language: "ts",
            title: "vite.config.ts",
            highlightLines: [2, 4, 5, 6],
            showLineNumbers: true,
        });

        expect(parseCodeMeta("filename=app.tsx", "tsx")).toEqual({
            language: "tsx",
            title: "app.tsx",
        });
    });
});

describe("pureform token helpers", () => {
    it("respects host registry tokenPrefix", () => {
        expect(mdxTokenVar("colors.primary", undefined, "#000")).toBe(
            "var(--colors-primary, #000)",
        );
        expect(
            mdxTokenVar("colors.primary", { tokenPrefix: "pf" }, "#000"),
        ).toBe("var(--pf-colors-primary, #000)");
    });

    it("resolves all semantic MDX tokens", () => {
        const tokens = resolveMdxTokens({ tokenPrefix: "pf" });
        expect(tokens.primary).toContain("--pf-colors-primary");
        expect(tokens.surfaceContainer).toContain(
            "--pf-colors-surface-container",
        );
        expect(tokens.radiusMedium).toContain("--pf-radii-medium");
        expect(tokens.fontMono).toContain("--pf-fonts-mono");
    });
});

describe("root entrypoint browser safety", () => {
    it("does not re-export compile-time markdown or rehype runtime modules", () => {
        const runtimeExports = Object.keys(core);

        expect(runtimeExports).not.toContain("mdxToMarkdown");
        expect(runtimeExports).not.toContain("remarkDowngradeMdx");
        expect(runtimeExports).not.toContain("defaultDowngradeHandlers");
        expect(runtimeExports).not.toContain("toMdHref");
        expect(
            runtimeExports.filter((name) => name.startsWith("rehype")),
        ).toEqual([]);
        expect(runtimeExports).not.toContain("normalizeRelativeMdxHref");
    });
});
