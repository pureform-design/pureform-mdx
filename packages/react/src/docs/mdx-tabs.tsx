"use client";

import { Tabs } from "@pureform/react/tabs";
import type { ReactNode } from "react";

export type MdxTabItem =
    | string
    | {
          readonly value: string;
          readonly label?: string | undefined;
          readonly disabled?: boolean | undefined;
      };

export interface MdxTabsProps {
    /** Tab items shown in the header bar (strings or `{ value, label }` objects). */
    readonly items: readonly MdxTabItem[];
    /** Initially selected tab value. Defaults to the first item's value. */
    readonly defaultValue?: string | undefined;
    readonly "aria-label"?: string | undefined;
    readonly children?: ReactNode;
}

function normalizeItem(item: MdxTabItem) {
    if (typeof item === "string") {
        return { value: item, label: item, disabled: false };
    }
    return {
        value: item.value,
        label: item.label ?? item.value,
        disabled: item.disabled ?? false,
    };
}

/**
 * Ergonomic JSX tabs wrapper for MDX documents backed by pureform's `Tabs` compound parts.
 */
export function MdxTabs({
    items,
    defaultValue,
    "aria-label": ariaLabel = "Tabs",
    children,
}: MdxTabsProps): ReactNode {
    const normalized = items.map(normalizeItem);
    const initial = defaultValue ?? normalized[0]?.value;

    return (
        <div data-pf-mdx-tabs="" style={{ margin: "1.25rem 0" }}>
            <Tabs.Root defaultValue={initial}>
                <Tabs.List aria-label={ariaLabel}>
                    {normalized.map((item) => (
                        <Tabs.Tab
                            key={item.value}
                            value={item.value}
                            disabled={item.disabled}
                        >
                            <Tabs.Label>{item.label}</Tabs.Label>
                            <Tabs.Indicator />
                        </Tabs.Tab>
                    ))}
                </Tabs.List>
                {children}
            </Tabs.Root>
        </div>
    );
}

export interface MdxTabProps {
    readonly value: string;
    readonly children?: ReactNode;
}

/** Tab panel child for `<MdxTabs>`. */
export function MdxTab({ value, children }: MdxTabProps): ReactNode {
    return (
        <Tabs.Content value={value} style={{ paddingTop: "0.75rem" }}>
            {children}
        </Tabs.Content>
    );
}
