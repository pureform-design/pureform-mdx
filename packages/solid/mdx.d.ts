declare module "*.mdx" {
    import type { TocEntry } from "@pureform-mdx/core";
    import type { MDXComponents } from "@pureform-mdx/solid/provider";
    import type { Component } from "solid-js";

    const MDXContent: Component<{
        components?: MDXComponents;
    }>;

    export default MDXContent;
    export const frontmatter: Record<string, unknown>;
    export const toc: readonly TocEntry[];
}

declare module "*.mdx?md" {
    const markdown: string;
    export default markdown;
    export const frontmatter: Record<string, unknown>;
}
