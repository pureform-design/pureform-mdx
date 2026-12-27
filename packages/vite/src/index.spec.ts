import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Plugin, ResolvedConfig } from "vite";
import { describe, expect, it } from "vitest";

import { createMdxRollupOptions, detectFramework, pureformMdx } from "./index";

describe("pureformMdx vite plugin", () => {
    it("configures Solid preset with jsx: true, solid provider, and HTML class attributes", async () => {
        const opts = createMdxRollupOptions({ framework: "solid" });
        expect(opts.jsx).toBe(true);
        expect(opts.providerImportSource).toBe(
            "@pureform-mdx/solid-web/provider",
        );

        const plugin = pureformMdx({ framework: "solid" });
        expect(plugin.enforce).toBe("pre");

        const transform =
            typeof plugin.transform === "function"
                ? plugin.transform
                : plugin.transform?.handler;
        expect(transform).toBeTypeOf("function");

        const source = [
            "---",
            "title: Hello Pureform",
            "---",
            "",
            "# Getting Started",
            "",
            '```ts title="app.ts"',
            "const answer = 42;",
            "```",
        ].join("\n");

        const result = await (
            transform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, source, "/docs/intro.mdx");

        expect(result?.code).toContain(
            'from "@pureform-mdx/solid-web/provider"',
        );
        expect(result?.code).toContain("export const frontmatter");
        expect(result?.code).toContain('id="getting-started"');
        expect(result?.code).toContain('data-language="ts"');
        expect(result?.code).toContain('data-title="app.ts"');
        expect(result?.code).toContain('class="language-ts"');
        expect(result?.code).not.toContain('className="language-ts"');
    });

    it("configures React preset with react provider and automatic JSX runtime", async () => {
        const opts = createMdxRollupOptions({ framework: "react" });
        expect(opts.jsx).toBe(false);
        expect(opts.providerImportSource).toBe(
            "@pureform-mdx/react-web/provider",
        );

        const plugin = pureformMdx({ framework: "react" });
        const transform =
            typeof plugin.transform === "function"
                ? plugin.transform
                : plugin.transform?.handler;

        const result = await (
            transform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, "## Section One\n\nHello **world**.", "/docs/react.mdx");

        expect(result?.code).toContain(
            'from "@pureform-mdx/react-web/provider"',
        );
        expect(result?.code).toContain('"section-one"');
    });

    it("auto-detects Solid or React when framework is omitted or 'auto'", async () => {
        const solidPlugin = pureformMdx();
        const solidConfigResolved =
            typeof solidPlugin.configResolved === "function"
                ? solidPlugin.configResolved
                : solidPlugin.configResolved?.handler;

        await solidConfigResolved?.call(
            {} as never,
            {
                root: "/tmp",
                plugins: [{ name: "solid" } as Plugin],
            } as unknown as ResolvedConfig,
        );

        const solidTransform =
            typeof solidPlugin.transform === "function"
                ? solidPlugin.transform
                : solidPlugin.transform?.handler;
        const solidOut = await (
            solidTransform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, "# Auto Solid", "/docs/auto.mdx");
        expect(solidOut?.code).toContain(
            'from "@pureform-mdx/solid-web/provider"',
        );

        const reactPlugin = pureformMdx({ framework: "auto" });
        const reactConfigResolved =
            typeof reactPlugin.configResolved === "function"
                ? reactPlugin.configResolved
                : reactPlugin.configResolved?.handler;

        await reactConfigResolved?.call(
            {} as never,
            {
                root: "/tmp",
                plugins: [{ name: "vite:react-babel" } as Plugin],
            } as unknown as ResolvedConfig,
        );

        const reactTransform =
            typeof reactPlugin.transform === "function"
                ? reactPlugin.transform
                : reactPlugin.transform?.handler;
        const reactOut = await (
            reactTransform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, "# Auto React", "/docs/auto.mdx");
        expect(reactOut?.code).toContain(
            'from "@pureform-mdx/react-web/provider"',
        );
    });

    it("detects framework from package.json and throws when ambiguous or missing", () => {
        const dir = mkdtempSync(join(tmpdir(), "pureform-mdx-detect-"));
        try {
            writeFileSync(
                join(dir, "package.json"),
                JSON.stringify({
                    dependencies: { "@pureform/solid": "0.1.0-rc.1" },
                }),
            );
            expect(detectFramework({ root: dir })).toBe("solid");

            writeFileSync(
                join(dir, "package.json"),
                JSON.stringify({ dependencies: { react: "^19.0.0" } }),
            );
            expect(detectFramework({ root: dir })).toBe("react");

            writeFileSync(
                join(dir, "package.json"),
                JSON.stringify({ dependencies: {} }),
            );
            expect(() => detectFramework({ root: dir })).toThrow(
                /could not auto-detect framework/,
            );
        } finally {
            rmSync(dir, { recursive: true, force: true });
        }
    });

    it("exports toc, transforms GitHub alerts, normalizes relative .mdx links, and highlights with Shiki", async () => {
        const plugin = pureformMdx({
            framework: "solid",
            syntaxHighlighting: true,
        });
        const transform =
            typeof plugin.transform === "function"
                ? plugin.transform
                : plugin.transform?.handler;

        const source = [
            "# Guide",
            "",
            "## Installation",
            "",
            "See [Next Steps](./next-steps.mdx#setup).",
            "",
            "> [!TIP]",
            "> Use pureform tokens.",
            "",
            '```ts title="demo.ts" {2} showLineNumbers',
            "const a = 1;",
            "const b = 2;",
            "```",
        ].join("\n");

        const result = await (
            transform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, source, "/docs/guide.mdx");

        expect(result?.code).toContain("export const toc =");
        expect(result?.code).toContain('id: "installation"');
        expect(result?.code).toContain('href="./next-steps#setup"');
        expect(result?.code).toContain('data-callout="tip"');
        expect(result?.code).toContain('data-title="demo.ts"');
        expect(result?.code).toContain('data-line-numbers=""');
        expect(result?.code).toContain('data-highlighted=""');
        expect(result?.code).toContain('"--shiki-light"');
        expect(result?.code).toContain('"--shiki-dark"');
    }, 10_000);

    it("supports ?md query imports returning progressively downgraded plain Markdown", async () => {
        const plugin = pureformMdx({ framework: "solid" });
        const transform =
            typeof plugin.transform === "function"
                ? plugin.transform
                : plugin.transform?.handler;

        const source = [
            "---",
            "title: Query MD",
            "---",
            "",
            '<Callout tone="tip" title="Pro Tip">Plain markdown ready.</Callout>',
        ].join("\n");

        const result = await (
            transform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, source, "/docs/query.mdx?md");

        expect(result?.code).toContain("export default ");
        expect(result?.code).toContain("> [!TIP] Pro Tip");
        expect(result?.code).toContain(
            'export const frontmatter = {"title":"Query MD"}',
        );
    });

    it('supports import attributes `with { type: "markdown" }` via resolveId', async () => {
        const plugin = pureformMdx({ framework: "solid" });
        const resolveId =
            typeof plugin.resolveId === "function"
                ? plugin.resolveId
                : plugin.resolveId?.handler;

        const resolved = await (
            resolveId as (
                source: string,
                importer: string | undefined,
                options: { attributes: Record<string, string> },
            ) => Promise<string | null>
        ).call(
            {
                resolve: async (src: string) => ({ id: `/abs/${src}` }),
            },
            "intro.mdx",
            "/abs/app.ts",
            { attributes: { type: "markdown" } },
        );

        expect(resolved).toBe("/abs/intro.mdx?md");
    });

    it('upgrades pure GFM `tab="..."` code blocks into <MdxTabs> and `<details><summary>` into <MdxAccordion>', async () => {
        const plugin = pureformMdx({
            framework: "solid",
            syntaxHighlighting: true,
        });
        const transform =
            typeof plugin.transform === "function"
                ? plugin.transform
                : plugin.transform?.handler;

        const source = [
            '```sh tab="Bun"',
            "bun add @pureform-mdx/solid",
            "```",
            "",
            '```sh tab="npm"',
            "npm install @pureform-mdx/solid",
            "```",
            "",
            "<details open>",
            "<summary>How does theming work?</summary>",
            "",
            "Pureform tokens update automatically.",
            "</details>",
            "",
            "<details>",
            "<summary>Works with React?</summary>",
            "",
            "Yes.",
            "</details>",
        ].join("\n");

        const result = await (
            transform as (
                code: string,
                id: string,
            ) => Promise<{ code: string } | null>
        ).call({}, source, "/docs/gfm.mdx");

        expect(result?.code).toContain('<MdxTabs items={["Bun", "npm"]}>');
        expect(result?.code).toContain('<MdxTab value="Bun">');
        expect(result?.code).toContain('<MdxTab value="npm">');
        expect(result?.code).toContain(
            "<MdxAccordion collapsible defaultValue={",
        );
        expect(result?.code).toContain('"how-does-theming-work"');
        expect(result?.code).toContain(
            '<MdxAccordionItem value="how-does-theming-work" title="How does theming work?">',
        );
        expect(result?.code).toContain(
            '<MdxAccordionItem value="works-with-react" title="Works with React?">',
        );
    });
});
