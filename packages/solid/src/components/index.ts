import {
    MDX_HTML_TAGS,
    type BaseMdxComponentOptions,
} from "@pureform-mdx/core";
import { dynamic } from "@solidjs/web";
import type { Component } from "solid-js";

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
    /** Custom component used for internal Markdown links (e.g. TanStack Router's `Link`). */
    readonly linkComponent?: Component<LinkComponentProps> | undefined;
    /** Additional or override MDX components merged on top of the pureform defaults. */
    readonly components?: MDXComponents | undefined;
}

function createIntrinsicDefaults(): MDXComponents {
    const map: MDXComponents = {};
    for (const tag of MDX_HTML_TAGS) {
        map[tag] = dynamic(() => tag) as Component<any>;
    }
    return map;
}

/**
 * Builds the complete Solid 2 MDX component map using pureform components
 * (`Text`, `Separator`, `Table`, `Media`, `Checkbox`, `CopyButton`) and the
 * host app's `PureformProvider` theme tokens.
 */
export function createMdxComponents(
    options: CreateMdxComponentsOptions = {},
): MDXComponents {
    return {
        ...createIntrinsicDefaults(),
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

/** Ready-to-use default Solid 2 pureform MDX component map. */
export const mdxComponents: MDXComponents = createMdxComponents();
