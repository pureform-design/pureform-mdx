import { Accordion } from "@pureform/solid-web/accordion";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";

export interface MdxAccordionProps {
    readonly multiple?: boolean | undefined;
    readonly collapsible?: boolean | undefined;
    readonly defaultValue?: readonly string[] | undefined;
    readonly children?: JSX.Element;
}

/**
 * Ergonomic JSX accordion wrapper for MDX documents backed by pureform's `Accordion` compound parts.
 *
 * ```mdx
 * <MdxAccordion collapsible>
 *   <MdxAccordionItem value="q1" title="How does theming work?">
 *     Pureform tokens update automatically.
 *   </MdxAccordionItem>
 * </MdxAccordion>
 * ```
 */
export function MdxAccordion(props: MdxAccordionProps): JSX.Element {
    return (
        <div data-pf-mdx-accordion="" style={{ margin: "1.25rem 0" }}>
            <Accordion.Root
                multiple={props.multiple}
                collapsible={props.collapsible ?? true}
                defaultValue={
                    props.defaultValue ? [...props.defaultValue] : undefined
                }
            >
                {props.children}
            </Accordion.Root>
        </div>
    );
}

export interface MdxAccordionItemProps {
    readonly value: string;
    readonly title: string;
    readonly description?: string | undefined;
    readonly disabled?: boolean | undefined;
    readonly children?: JSX.Element;
}

/** Accordion item child for `<MdxAccordion>`. */
export function MdxAccordionItem(props: MdxAccordionItemProps): JSX.Element {
    return (
        <Accordion.Item value={props.value} disabled={props.disabled}>
            <Accordion.Trigger>
                <Accordion.Text>
                    <Accordion.Title>{props.title}</Accordion.Title>
                    <Show when={props.description}>
                        <Accordion.Description>
                            {props.description}
                        </Accordion.Description>
                    </Show>
                </Accordion.Text>
                <Accordion.Indicator />
            </Accordion.Trigger>
            <Accordion.Content>{props.children}</Accordion.Content>
        </Accordion.Item>
    );
}
