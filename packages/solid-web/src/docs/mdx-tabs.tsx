import { Tabs } from "@pureform/solid-web/tabs";
import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

import { useMdxTokens } from "../tokens";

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
    /** Size tabs to their content (with Material's 90px min-width) instead of stretching full width. Defaults to `true`. */
    readonly scrollable?: boolean | undefined;
    readonly "aria-label"?: string | undefined;
    readonly children?: JSX.Element;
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
 *
 * ```mdx
 * <MdxTabs items={["Bun", "npm"]}>
 *   <MdxTab value="Bun">...</MdxTab>
 *   <MdxTab value="npm">...</MdxTab>
 * </MdxTabs>
 * ```
 */
export function MdxTabs(props: MdxTabsProps): JSX.Element {
    const tokens = useMdxTokens();
    const normalized = () => props.items.map(normalizeItem);
    const defaultValue = () => props.defaultValue ?? normalized()[0]?.value;

    return (
        <div data-pf-mdx-tabs="" style={{ margin: "1.25rem 0" }}>
            <Tabs.Root
                defaultValue={defaultValue()}
                scrollable={props.scrollable ?? true}
            >
                <Tabs.List
                    aria-label={props["aria-label"] ?? "Tabs"}
                    style={{
                        width: "100%",
                        "justify-content": "flex-start",
                        "padding-inline-start": "0",
                        "border-bottom": `1px solid ${tokens().outlineVariant}`,
                    }}
                >
                    <For each={normalized()}>
                        {(item) => (
                            <Tabs.Tab
                                value={item.value}
                                disabled={item.disabled}
                                style={{
                                    "min-width": "0",
                                    "box-shadow": "none",
                                }}
                            >
                                <Tabs.Label>{item.label}</Tabs.Label>
                                <Tabs.Indicator />
                            </Tabs.Tab>
                        )}
                    </For>
                </Tabs.List>
                {props.children}
            </Tabs.Root>
        </div>
    );
}

export interface MdxTabProps {
    readonly value: string;
    readonly children?: JSX.Element;
}

/** Tab panel child for `<MdxTabs>`. */
export function MdxTab(props: MdxTabProps): JSX.Element {
    return (
        <Tabs.Content value={props.value} style={{ "padding-top": "0.75rem" }}>
            {props.children}
        </Tabs.Content>
    );
}
