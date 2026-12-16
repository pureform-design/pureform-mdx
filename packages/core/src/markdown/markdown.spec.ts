import { describe, expect, it } from "vitest";

import { mdxToMarkdown } from "./index";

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
});
