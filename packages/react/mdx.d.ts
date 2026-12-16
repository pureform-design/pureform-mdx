declare module "*.mdx" {
    import type { TocEntry } from "@pureform-mdx/core";
    import type { MDXComponents } from "@pureform-mdx/react/provider";
    import type { ComponentType } from "react";

    const MDXContent: ComponentType<{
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
