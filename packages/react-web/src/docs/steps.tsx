"use client";

import { Text } from "@pureform/react-web/text";
import { Children, createContext, use, type ReactNode } from "react";

import { useMdxTokens } from "../tokens";

const StepIndexContext = createContext<number | undefined>(undefined);

export interface StepsProps {
    readonly children?: ReactNode;
}

/**
 * Vertical all-visible numbered step guide for documentation pages.
 * For an interactive wizard where one step is active at a time, use `MdxStepper` / `Stepper`.
 */
export function Steps({ children }: StepsProps): ReactNode {
    const tokens = useMdxTokens();
    return (
        <ol
            data-pf-mdx-steps=""
            style={{
                listStyle: "none",
                margin: "1.5rem 0",
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
                borderInlineStart: `2px solid ${tokens.outlineVariant}`,
                marginInlineStart: "0.875rem",
                paddingInlineStart: "1.5rem",
            }}
        >
            {Children.map(children, (child, index) => (
                <StepIndexContext value={index + 1}>{child}</StepIndexContext>
            ))}
        </ol>
    );
}

export interface StepProps {
    readonly title?: string | undefined;
    readonly step?: number | undefined;
    readonly children?: ReactNode;
}

/** A single numbered step inside `<Steps>`. */
export function Step({ title, step, children }: StepProps): ReactNode {
    const tokens = useMdxTokens();
    const index = use(StepIndexContext);
    const stepNumber = step ?? index;

    return (
        <li
            data-pf-mdx-step=""
            style={{
                position: "relative",
            }}
        >
            {stepNumber !== undefined ? (
                <span
                    aria-hidden="true"
                    data-pf-mdx-step-badge=""
                    style={{
                        position: "absolute",
                        insetInlineStart: "-2.4375rem",
                        top: 0,
                        width: "1.75rem",
                        height: "1.75rem",
                        borderRadius: "9999px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.8125rem",
                        fontWeight: 600,
                        backgroundColor: tokens.primaryContainer,
                        color: tokens.onPrimaryContainer,
                        border: `2px solid ${tokens.surface}`,
                    }}
                >
                    {stepNumber}
                </span>
            ) : null}
            {title ? (
                <Text
                    as="div"
                    textStyle="titleMedium"
                    style={{
                        display: "block",
                        marginBottom: "0.375rem",
                        color: tokens.onSurface,
                    }}
                >
                    {title}
                </Text>
            ) : null}
            <div>{children}</div>
        </li>
    );
}
