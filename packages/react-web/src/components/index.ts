"use client";

import type { BaseMdxComponentOptions } from "@pureform-mdx/core";
import type { ComponentType } from "react";

import { MdxAccordion, MdxAccordionItem } from "../docs/mdx-accordion";
import { MdxTab, MdxTabs } from "../docs/mdx-tabs";
import type { MDXComponents } from "../provider";
import { createCodeComponents } from "./code";
import { createHeadingComponents } from "./headings";
import { createListComponents } from "./lists";
import { createMediaComponents } from "./media";
import { createProseComponents, type LinkComponentProps } from "./prose";
import { createTableComponents } from "./table";

export type { LinkComponentProps };

export interface CreateMdxComponentsOptions extends BaseMdxComponentOptions {
    /** Custom component used for internal Markdown links (e.g. Next.js or TanStack Router `Link`). */
    readonly linkComponent?: ComponentType<LinkComponentProps> | undefined;
    /** Additional or override MDX components merged on top of the pureform defaults. */
    readonly components?: MDXComponents | undefined;
}

/**
 * Builds the complete React 19 MDX component map using pureform components
 * (`Text`, `Separator`, `Table`, `Media`, `Checkbox`, `CopyButton`) and the
 * host app's `PureformProvider` theme tokens.
 */
export function createMdxComponents(
    options: CreateMdxComponentsOptions = {},
): MDXComponents {
    return {
        ...createHeadingComponents({
            headings: options.headings,
            headingAnchors: options.headingAnchors,
        }),
        ...createProseComponents({
            paragraphTextStyle: options.paragraphTextStyle,
            externalLinksNewTab: options.externalLinksNewTab,
            linkComponent: options.linkComponent,
        }),
        ...createListComponents({
            interactiveTaskLists: options.interactiveTaskLists,
        }),
        ...createTableComponents({
            stripedTables: options.stripedTables,
        }),
        ...createCodeComponents({
            copyButton: options.copyButton,
        }),
        ...createMediaComponents(),
        MdxTabs,
        MdxTab,
        MdxAccordion,
        MdxAccordionItem,
        ...options.components,
    };
}

/** Ready-to-use default React 19 pureform MDX component map. */
export const mdxComponents: MDXComponents = createMdxComponents();
