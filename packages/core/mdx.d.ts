declare module "*.mdx" {
    import type { TocEntry } from "@pureform-mdx/core";

    const MDXContent: (props: { components?: Record<string, unknown> }) => any;

    export default MDXContent;
    export const frontmatter: Record<string, unknown>;
    export const toc: readonly TocEntry[];
}

declare module "*.mdx?md" {
    const markdown: string;
    export default markdown;
    export const frontmatter: Record<string, unknown>;
}
