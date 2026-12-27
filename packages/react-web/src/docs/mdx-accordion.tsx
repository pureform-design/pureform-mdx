"use client";

import { Accordion } from "@pureform/react-web/accordion";
import type { ReactNode } from "react";

export interface MdxAccordionProps {
    readonly multiple?: boolean | undefined;
    readonly collapsible?: boolean | undefined;
    readonly defaultValue?: readonly string[] | undefined;
    readonly children?: ReactNode;
}

/**
 * Ergonomic JSX accordion wrapper for MDX documents backed by pureform's `Accordion` compound parts.
 */
export function MdxAccordion({
    multiple,
    collapsible = true,
    defaultValue,
    children,
}: MdxAccordionProps): ReactNode {
    return (
        <div data-pf-mdx-accordion="" style={{ margin: "1.25rem 0" }}>
            <Accordion.Root
                multiple={multiple}
                collapsible={collapsible}
                defaultValue={defaultValue ? [...defaultValue] : undefined}
            >
                {children}
            </Accordion.Root>
        </div>
    );
}

export interface MdxAccordionItemProps {
    readonly value: string;
    readonly title: string;
    readonly description?: string | undefined;
    readonly disabled?: boolean | undefined;
    readonly children?: ReactNode;
}

/** Accordion item child for `<MdxAccordion>`. */
export function MdxAccordionItem({
    value,
    title,
    description,
    disabled,
    children,
}: MdxAccordionItemProps): ReactNode {
    return (
        <Accordion.Item value={value} disabled={disabled}>
            <Accordion.Trigger>
                <Accordion.Text>
                    <Accordion.Title>{title}</Accordion.Title>
                    {description ? (
                        <Accordion.Description>
                            {description}
                        </Accordion.Description>
                    ) : null}
                </Accordion.Text>
                <Accordion.Indicator />
            </Accordion.Trigger>
            <Accordion.Content>{children}</Accordion.Content>
        </Accordion.Item>
    );
}
