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

function tonePalette(tone: CalloutTone, tokens: MdxTokens) {
    switch (tone) {
        case "info":
            return {
                accent: tokens.info,
                bg: tokens.infoContainer,
                fg: tokens.onInfoContainer,
            };
        case "tip":
            return {
                accent: tokens.success,
                bg: tokens.successContainer,
                fg: tokens.onSuccessContainer,
            };
        case "warning":
            return {
                accent: tokens.warning,
                bg: tokens.warningContainer,
                fg: tokens.onWarningContainer,
            };
        case "danger":
            return {
                accent: tokens.error,
                bg: tokens.errorContainer,
                fg: tokens.onErrorContainer,
            };
        case "note":
        default:
            return {
                accent: tokens.primary,
                bg: tokens.surfaceContainerLow,
                fg: tokens.onSurface,
            };
    }
}

/**
 * Admonition / Callout component built on pureform's `Card.Root` and `Text`,
 * styled with the host theme's semantic color tokens.
 */
export function Callout({
    tone = "note",
    title,
    children,
}: CalloutProps): ReactNode {
    const tokens = useMdxTokens();
    const palette = tonePalette(tone, tokens);
    const heading = title ?? DEFAULT_TITLES[tone];

    return (
        <Card.Root
            as="aside"
            variant="outlined"
            data-pf-mdx-callout={tone}
            style={{
                margin: "1.25rem 0",
                padding: "1rem 1.25rem",
                backgroundColor: palette.bg,
                color: palette.fg,
                borderColor: palette.accent,
                borderInlineStart: `4px solid ${palette.accent}`,
                borderRadius: tokens.radiusMedium,
            }}
        >
            {heading ? (
                <Text
                    as="div"
                    textStyle="titleSmall"
                    style={{
                        display: "block",
                        marginBottom: "0.375rem",
                        color: palette.fg,
                        fontWeight: 600,
                    }}
                >
                    {heading}
                </Text>
            ) : null}
            <div style={{ color: palette.fg }}>{children}</div>
        </Card.Root>
    );
}
