import { describe, expect, it } from "vitest";

import { mdxToMarkdown, toMdHref } from "./index";

describe("mdxToMarkdown progressive downgrade", () => {
    it("downgrades all pureform-mdx JSX components into clean GFM Markdown", () => {
        const source = [
            "---",
            "title: Guide",
            "description: Sample guide",
            "---",
            "",
            'import { Foo } from "./foo";',
            "",
            "# Guide",
            "",
            "See [Components](./components.mdx#tables).",
            "",
            '<Callout tone="warning" title="Careful">',
            "Watch your peer dependencies.",
            "</Callout>",
            "",
            '<MdxTabs items={["Bun", "npm"]}>',
            '<MdxTab value="Bun">',
            "",
            "```sh",
            "bun add @pureform-mdx/solid",
            "```",
            "",
            "</MdxTab>",
            '<MdxTab value="npm">',
            "",
            "```sh",
            "npm install @pureform-mdx/solid",
            "```",
            "",
            "</MdxTab>",
            "</MdxTabs>",
            "",
            "<Steps>",
            '<Step title="Install">Run bun install.</Step>',
            '<Step title="Build">Run vite build.</Step>',
            "</Steps>",
            "",
            '<MdxStepper items={["First", "Second"]}>',
            "<MdxStepperStep index={0}>Step one body.</MdxStepperStep>",
            "<MdxStepperStep index={1}>Step two body.</MdxStepperStep>",
            "</MdxStepper>",
            "",
            "<MdxAccordion>",
            '<MdxAccordionItem value="q1" title="Why?" description="Short answer">',
            "Because it works.",
            "</MdxAccordionItem>",
            "</MdxAccordion>",
            "",
            "<CardGroup>",
            '<DocCard title="Next" description="Keep reading" href="./next.mdx" />',
            "</CardGroup>",
            "",
            '<CodeBlock title="app.ts" language="ts" code="const x = 1;" />',
            "",
            '<Badge>v1</Badge> <Chip label="Solid 2" />',
        ].join("\n");

        const { markdown, frontmatter } = mdxToMarkdown(source);

        expect(frontmatter).toEqual({
            title: "Guide",
            description: "Sample guide",
        });

        expect(markdown).not.toContain("import { Foo }");
        expect(markdown).not.toContain("<Callout");
        expect(markdown).not.toContain("<MdxTabs");
        expect(markdown).not.toContain("<Steps");
        expect(markdown).not.toContain("<MdxStepper");
        expect(markdown).not.toContain("<MdxAccordion");
        expect(markdown).not.toContain("<CardGroup");
        expect(markdown).not.toContain("<CodeBlock");
        expect(markdown).not.toContain("<Badge");
        expect(markdown).not.toContain("<Chip");

        expect(markdown).toContain("[Components](./components.md#tables)");
        expect(markdown).toContain("> [!WARNING] Careful");
        expect(markdown).toContain("**Bun**");
        expect(markdown).toContain("bun add @pureform-mdx/solid");
        expect(markdown).toContain("1. **Install**");
        expect(markdown).toMatch(/1[.)] \*\*First\*\*/);
        expect(markdown).toContain("### Why?");
        expect(markdown).toContain("*Short answer*");
        expect(markdown).toContain("- [Next](./next.md) — Keep reading");
        expect(markdown).toContain('```ts title="app.ts"');
        expect(markdown).toContain("const x = 1;");
        expect(markdown).toContain("`v1`");
        expect(markdown).toContain("`Solid 2`");
    });

    it("supports custom and overridden downgrade handlers via options.handlers", () => {
        const source = [
            '<PricingTier name="Pro" price="$29/mo">Unlimited builds</PricingTier>',
            "<Badge>beta</Badge>",
        ].join("\n\n");

        const { markdown } = mdxToMarkdown(source, {
            handlers: {
                PricingTier: (node, ctx) => [
                    {
                        type: "paragraph",
                        children: [
                            {
                                type: "text",
                                value: `${ctx.getAttr(node, "name")} (${ctx.getAttr(node, "price")}): ${ctx.text(node.children)}`,
                            },
                        ],
                    },
                ],
                Badge: (node, ctx) => [
                    {
                        type: "text",
                        value: `[${ctx.text(node.children).toUpperCase()}]`,
                    },
                ],
            },
        });

        expect(markdown).toContain("Pro ($29/mo): Unlimited builds");
        expect(markdown).toContain("[BETA]");
    });

    it("rewrites extensionless doc routes and preserves non-doc links by default", () => {
        const source = [
            "- [Start](/docs/tutorials/getting-started)",
            "- [Install](/docs/tutorials/getting-started#install)",
            "- [Trailing](/docs/guide/)",
            "- [Relative](./components?tab=solid#props)",
            "- [Home](/)",
            "- [Logo](/assets/logo.png)",
            "- [External](https://example.com/docs/intro)",
            '<DocCard title="Config" href="/docs/reference/configuration" />',
        ].join("\n\n");

        const { markdown } = mdxToMarkdown(source);

        expect(markdown).toContain(
            "[Start](/docs/tutorials/getting-started.md)",
        );
        expect(markdown).toContain(
            "[Install](/docs/tutorials/getting-started.md#install)",
        );
        expect(markdown).toContain("[Trailing](/docs/guide.md)");
        expect(markdown).toContain(
            "[Relative](./components.md?tab=solid#props)",
        );
        expect(markdown).toContain("[Home](/)");
        expect(markdown).toContain("[Logo](/assets/logo.png)");
        expect(markdown).toContain(
            "[External](https://example.com/docs/intro)",
        );
        expect(markdown).toContain(
            "[Config](/docs/reference/configuration.md)",
        );
    });

    it("supports rewriteLinksToMd: false and a custom rewriter function", () => {
        const source = [
            "[Docs](/docs/guide) and [Pricing](/pricing)",
            '<DocCard title="API" href="/docs/api" />',
        ].join("\n\n");

        const disabled = mdxToMarkdown(source, { rewriteLinksToMd: false });
        expect(disabled.markdown).toContain("[Docs](/docs/guide)");
        expect(disabled.markdown).toContain("- [API](/docs/api)");

        const custom = mdxToMarkdown(source, {
            rewriteLinksToMd: (href, defaultRewrite) =>
                href.startsWith("/docs/") ? defaultRewrite(href) : href,
        });
        expect(custom.markdown).toContain("[Docs](/docs/guide.md)");
        expect(custom.markdown).toContain("[Pricing](/pricing)");
        expect(custom.markdown).toContain("- [API](/docs/api.md)");
    });
});

describe("toMdHref", () => {
    it("rewrites .mdx and extensionless internal routes while skipping non-doc URLs", () => {
        expect(toMdHref("./components.mdx#tables")).toBe(
            "./components.md#tables",
        );
        expect(toMdHref("./components.MDX?v=1#top")).toBe(
            "./components.md?v=1#top",
        );
        expect(toMdHref("./components.md#tables")).toBe(
            "./components.md#tables",
        );
        expect(toMdHref("/docs/tutorials/getting-started")).toBe(
            "/docs/tutorials/getting-started.md",
        );
        expect(toMdHref("/docs/guide/")).toBe("/docs/guide.md");
        expect(toMdHref("/docs/guide/?tab=1#top")).toBe(
            "/docs/guide.md?tab=1#top",
        );
        expect(toMdHref("/docs/v2.0")).toBe("/docs/v2.0.md");
        expect(toMdHref("../intro#overview")).toBe("../intro.md#overview");

        expect(toMdHref("")).toBe("");
        expect(toMdHref("#section")).toBe("#section");
        expect(toMdHref("?tab=bun")).toBe("?tab=bun");
        expect(toMdHref("/")).toBe("/");
        expect(toMdHref(".")).toBe(".");
        expect(toMdHref("./")).toBe("./");
        expect(toMdHref("..")).toBe("..");
        expect(toMdHref("../")).toBe("../");
        expect(toMdHref("../..")).toBe("../..");
        expect(toMdHref("/llms.txt")).toBe("/llms.txt");
        expect(toMdHref("/assets/logo.png")).toBe("/assets/logo.png");
        expect(toMdHref("/api/search.json?q=test")).toBe(
            "/api/search.json?q=test",
        );
        expect(toMdHref("https://example.com/docs/intro")).toBe(
            "https://example.com/docs/intro",
        );
        expect(toMdHref("//cdn.example.com/docs")).toBe(
            "//cdn.example.com/docs",
        );
        expect(toMdHref("mailto:test@example.com")).toBe(
            "mailto:test@example.com",
        );
        expect(toMdHref("tel:+1234567890")).toBe("tel:+1234567890");
    });
});
