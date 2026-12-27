"use client";

import { Checkbox } from "@pureform/react-web/checkbox";
import { Text } from "@pureform/react-web/text";
import type { ComponentType, CSSProperties, ReactNode } from "react";

function hasClass(className: unknown, token: string): boolean {
    if (typeof className !== "string") return false;
    return className.split(/\s+/).includes(token);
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
): Record<string, ComponentType<any>> {
    const interactiveTaskLists = options.interactiveTaskLists ?? false;
    function UnorderedList({
        className,
        style,
        children,
        ...rest
    }: {
        className?: string;
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const isTaskList = hasClass(className, "contains-task-list");
        return (
            <ul
                className={className}
                {...rest}
                style={{
                    marginTop: 0,
                    marginBottom: "1rem",
                    paddingInlineStart: isTaskList ? 0 : "1.5rem",
                    listStyleType: isTaskList ? "none" : "disc",
                    ...style,
                }}
            >
                {children}
            </ul>
        );
    }

    function OrderedList({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        return (
            <ol
                {...rest}
                style={{
                    marginTop: 0,
                    marginBottom: "1rem",
                    paddingInlineStart: "1.5rem",
                    listStyleType: "decimal",
                    ...style,
                }}
            >
                {children}
            </ol>
        );
    }

    function ListItem({
        className,
        style,
        children,
        ...rest
    }: {
        className?: string;
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const isTaskItem = hasClass(className, "task-list-item");
        return (
            <Text
                as="li"
                textStyle="bodyLarge"
                className={className}
                {...rest}
                style={{
                    display: isTaskItem ? "block" : "list-item",
                    marginBottom: "0.35rem",
                    ...style,
                }}
            >
                {children}
            </Text>
        );
    }

    function Input(props: Record<string, unknown>) {
        if (props.type === "checkbox") {
            return (
                <span
                    style={{
                        display: "inline-flex",
                        verticalAlign: "middle",
                        marginInlineEnd: "0.375rem",
                    }}
                >
                    {interactiveTaskLists ? (
                        <Checkbox
                            defaultChecked={Boolean(props.checked)}
                            aria-label={
                                typeof props["aria-label"] === "string"
                                    ? props["aria-label"]
                                    : "Task item"
                            }
                        />
                    ) : (
                        <Checkbox
                            checked={Boolean(props.checked)}
                            disabled={Boolean(props.disabled)}
                            aria-label={
                                typeof props["aria-label"] === "string"
                                    ? props["aria-label"]
                                    : "Task item"
                            }
                        />
                    )}
                </span>
            );
        }
        return <input {...props} />;
    }

    return {
        ul: UnorderedList,
        ol: OrderedList,
        li: ListItem,
        input: Input,
    };
}
