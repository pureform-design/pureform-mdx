"use client";

import type { CalloutTone, MdxTokens } from "@pureform-mdx/core";
import { Card } from "@pureform/react/card";
import { Text } from "@pureform/react/text";
import type { ReactNode } from "react";

import { useMdxTokens } from "../tokens";

export interface CalloutProps {
    readonly tone?: CalloutTone | undefined;
    readonly title?: string | undefined;
    readonly children?: ReactNode;
}

const DEFAULT_TITLES: Record<CalloutTone, string> = {
    note: "Note",
    info: "Info",
    tip: "Tip",
    warning: "Warning",
    danger: "Danger",
};

function toneAccent(tone: CalloutTone, tokens: MdxTokens): string {
    switch (tone) {
        case "info":
            return tokens.info;
        case "tip":
            return tokens.success;
        case "warning":
            return tokens.warning;
        case "danger":
            return tokens.error;
        case "note":
        default:
            return tokens.primary;
    }
}

/**
 * Admonition / Callout component built on pureform's `Card.Root` and `Text`,
 * using calm surface tokens with a subtle semantic accent bar and title.
 */
export function Callout({
    tone = "note",
    title,
    children,
}: CalloutProps): ReactNode {
    const tokens = useMdxTokens();
    const accent = toneAccent(tone, tokens);
    const heading = title ?? DEFAULT_TITLES[tone];

    return (
        <Card.Root
            as="aside"
            variant="outlined"
            data-pf-mdx-callout={tone}
            style={{
                margin: "1.25rem 0",
                padding: "0.875rem 1rem",
            }}
        >
            {heading ? (
                <Text
                    as="div"
                    textStyle="labelLarge"
                    style={{
                        display: "block",
                        marginBottom: "0.25rem",
                        color: accent,
                        fontWeight: 600,
                    }}
                >
                    {heading}
                </Text>
            ) : null}
            <Text
                as="div"
                textStyle="bodyMedium"
                style={{
                    display: "block",
                    color: tokens.onSurfaceVariant,
                    fontSize: "0.875rem",
                    lineHeight: 1.55,
                }}
            >
                {children}
            </Text>
        </Card.Root>
    );
}
