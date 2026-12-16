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
export function Callout(props: CalloutProps): JSX.Element {
    const tokens = useMdxTokens();
    const tone = () => props.tone ?? "note";
    const accent = () => toneAccent(tone(), tokens());
    const heading = () => props.title ?? DEFAULT_TITLES[tone()];

    return (
        <Card.Root
            as="aside"
            variant="outlined"
            data-pf-mdx-callout={tone()}
            style={{
                margin: "1.25rem 0",
                padding: "0.875rem 1rem",
            }}
        >
            <Show when={heading()}>
                <Text
                    as="div"
                    textStyle="labelLarge"
                    style={{
                        display: "block",
                        "margin-bottom": "0.25rem",
                        color: accent(),
                        "font-weight": 600,
                    }}
                >
                    {heading()}
                </Text>
            </Show>
            <Text
                as="div"
                textStyle="bodyMedium"
                style={{
                    display: "block",
                    color: tokens().onSurfaceVariant,
                    "font-size": "0.875rem",
                    "line-height": "1.55",
                }}
            >
                {props.children}
            </Text>
        </Card.Root>
    );
}
