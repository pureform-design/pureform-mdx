import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";

import {
    defaultDowngradeHandlers,
    remarkDowngradeMdx,
    toMdHref,
    type JsxAttr,
    type MdastNode,
    type MdxDowngradeContext,
    type MdxDowngradeHandler,
    type MdxDowngradeOptions,
    type MdxDowngradeRegistry,
    type MdxHrefRewriter,
} from "./downgrade";

export {
    defaultDowngradeHandlers,
    remarkDowngradeMdx,
    toMdHref,
    type JsxAttr,
    type MdastNode,
    type MdxDowngradeContext,
    type MdxDowngradeHandler,
    type MdxDowngradeOptions,
    type MdxDowngradeRegistry,
    type MdxHrefRewriter,
};

export interface MdxToMarkdownResult {
    readonly markdown: string;
    readonly frontmatter: Record<string, unknown>;
}

/**
 * Compiles an `.mdx` source string into clean, plain GFM Markdown (`.md`) by
 * progressively downgrading all pureform-mdx JSX components (`Callout`,
 * `MdxTabs`, `MdxAccordion`, `Steps`, `MdxStepper`, `CardGroup`, `DocCard`,
 * `CodeBlock`, `Badge`, `Chip`) and stripping ESM imports/exports.
 */
export function mdxToMarkdown(
    source: string,
    options: MdxDowngradeOptions = {},
): MdxToMarkdownResult {
    let frontmatter: Record<string, unknown> = {};

    const extractFrontmatter = () => (tree: unknown) => {
        const root = tree as {
            children?: Array<{ type: string; value?: string }>;
        };
        const yamlNode = root.children?.find((n) => n.type === "yaml");
        if (yamlNode?.value) {
            try {
                const parsed = parseYaml(yamlNode.value) as unknown;
                if (parsed && typeof parsed === "object") {
                    frontmatter = parsed as Record<string, unknown>;
                }
            } catch {
                // Ignore malformed frontmatter
            }
        }
    };

    const processor = unified()
        .use(remarkParse)
        .use(remarkFrontmatter, ["yaml"])
        .use(remarkGfm)
        .use(remarkMdx)
        .use(extractFrontmatter)
        .use(remarkDowngradeMdx as never, options)
        .use(remarkStringify, {
            bullet: "-",
            fences: true,
            rule: "-",
        });

    const markdown =
        String(processor.processSync(source))
            .replace(
                /^> \\\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gm,
                "> [!$1]",
            )
            .trim() + "\n";
    return { markdown, frontmatter };
}
