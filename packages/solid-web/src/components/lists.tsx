import { Checkbox } from "@pureform/solid-web/checkbox";
import { Text } from "@pureform/solid-web/text";
import type { JSX } from "@solidjs/web";
import { Show, type Component } from "solid-js";

function hasClass(props: Record<string, unknown>, token: string): boolean {
    const raw =
        (typeof props.class === "string" ? props.class : "") +
        " " +
        (typeof props.className === "string" ? props.className : "");
    return raw.split(/\s+/).includes(token);
}

export interface ListFactoryOptions {
    /** Allow GFM task list checkboxes to be toggled interactively. Defaults to `false`. */
    readonly interactiveTaskLists?: boolean | undefined;
}

/**
 * List & GFM task-list MDX components (`ul`, `ol`, `li`, `input`).
 * GFM task checkboxes (`- [x] Done`) render using pureform's `Checkbox`.
 */
export function createListComponents(
    options: ListFactoryOptions = {},
): Record<string, Component<any>> {
    const interactiveTaskLists = options.interactiveTaskLists ?? false;
    const UnorderedList: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const isTaskList = () => hasClass(props, "contains-task-list");
        return (
            <ul
                {...props}
                style={{
                    "margin-top": "0",
                    "margin-bottom": "1rem",
                    "padding-inline-start": isTaskList() ? "0" : "1.5rem",
                    "list-style-type": isTaskList() ? "none" : "disc",
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </ul>
        );
    };

    const OrderedList: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => (
        <ol
            {...props}
            style={{
                "margin-top": "0",
                "margin-bottom": "1rem",
                "padding-inline-start": "1.5rem",
                "list-style-type": "decimal",
                ...(typeof props.style === "object" && props.style
                    ? (props.style as JSX.CSSProperties)
                    : {}),
            }}
        >
            {props.children}
        </ol>
    );

    const ListItem: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const isTaskItem = () => hasClass(props, "task-list-item");
        return (
            <Text
                as="li"
                textStyle="bodyLarge"
                {...props}
                style={{
                    display: isTaskItem() ? "block" : "list-item",
                    "margin-bottom": "0.35rem",
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </Text>
        );
    };

    const Input: Component<Record<string, unknown>> = (props) => (
        <Show when={props.type === "checkbox"} fallback={<input {...props} />}>
            <span
                style={{
                    display: "inline-flex",
                    "vertical-align": "middle",
                    "margin-inline-end": "0.375rem",
                }}
            >
                <Show
                    when={interactiveTaskLists}
                    fallback={
                        <Checkbox
                            checked={Boolean(props.checked)}
                            disabled={Boolean(props.disabled)}
                            aria-label={
                                typeof props["aria-label"] === "string"
                                    ? props["aria-label"]
                                    : "Task item"
                            }
                        />
                    }
                >
                    <Checkbox
                        defaultChecked={Boolean(props.checked)}
                        aria-label={
                            typeof props["aria-label"] === "string"
                                ? props["aria-label"]
                                : "Task item"
                        }
                    />
                </Show>
            </span>
        </Show>
    );

    return {
        ul: UnorderedList,
        ol: OrderedList,
        li: ListItem,
        input: Input,
    };
}
