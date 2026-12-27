"use client";

import type { CalloutTone, MdxTokens } from "@pureform-mdx/core";
import { Card } from "@pureform/react-web/card";
import { Text } from "@pureform/react-web/text";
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

function containerColor(tone: CalloutTone, tokens: MdxTokens): string {
    switch (tone) {
        case "info":
            return tokens.infoContainer;
        case "tip":
            return tokens.successContainer;
        case "warning":
            return tokens.warningContainer;
        case "danger":
            return tokens.errorContainer;
        case "note":
        default:
            return tokens.primaryContainer;
    }
}

function onContainerColor(tone: CalloutTone, tokens: MdxTokens): string {
    switch (tone) {
        case "info":
            return tokens.onInfoContainer;
        case "tip":
            return tokens.onSuccessContainer;
        case "warning":
            return tokens.onWarningContainer;
        case "danger":
            return tokens.onErrorContainer;
        case "note":
        default:
            return tokens.onPrimaryContainer;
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
    const container = containerColor(tone, tokens);
    const onContainer = onContainerColor(tone, tokens);
    const heading = title ?? DEFAULT_TITLES[tone];

    return (
        <Card.Root
            as="aside"
            variant="outlined"
            data-pf-mdx-callout={tone}
            style={{
                margin: "1.25rem 0",
                padding: "0.875rem 1rem",
                backgroundColor: container,
                color: onContainer,
            }}
        >
            {heading ? (
                <Text
                    as="div"
                    textStyle="labelLarge"
                    style={{
                        display: "block",
                        marginBottom: "0.25rem",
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
