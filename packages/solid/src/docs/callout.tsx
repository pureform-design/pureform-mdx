import type { CalloutTone, MdxTokens } from "@pureform-mdx/core";
import { Card } from "@pureform/solid/card";
import { Text } from "@pureform/solid/text";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";

import { useMdxTokens } from "../tokens";

export interface CalloutProps {
    readonly tone?: CalloutTone | undefined;
    readonly title?: string | undefined;
    readonly children?: JSX.Element;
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
export function Callout(props: CalloutProps): JSX.Element {
    const tokens = useMdxTokens();
    const tone = () => props.tone ?? "note";
    const palette = () => tonePalette(tone(), tokens());
    const heading = () => props.title ?? DEFAULT_TITLES[tone()];

    return (
        <Card.Root
            as="aside"
            variant="outlined"
            data-pf-mdx-callout={tone()}
            style={{
                margin: "1.25rem 0",
                padding: "1rem 1.25rem",
                "background-color": palette().bg,
                color: palette().fg,
                "border-color": palette().accent,
                "border-inline-start": `4px solid ${palette().accent}`,
                "border-radius": tokens().radiusMedium,
            }}
        >
            <Show when={heading()}>
                <Text
                    as="div"
                    textStyle="titleSmall"
                    style={{
                        display: "block",
                        "margin-bottom": "0.375rem",
                        color: palette().fg,
                        "font-weight": 600,
                    }}
                >
                    {heading()}
                </Text>
            </Show>
            <div style={{ color: palette().fg }}>{props.children}</div>
        </Card.Root>
    );
}
