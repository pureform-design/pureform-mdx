import { CopyButton } from "@pureform/solid-web/copy-button";
import { Text } from "@pureform/solid-web/text";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";

import { useMdxTokens } from "../tokens";

export interface CodeBlockProps {
    readonly code: string;
    readonly language?: string | undefined;
    readonly title?: string | undefined;
    readonly copyable?: boolean | undefined;
}

/**
 * Standalone code block docs component using pureform's `CopyButton` and theme tokens.
 */
export function CodeBlock(props: CodeBlockProps): JSX.Element {
    const tokens = useMdxTokens();
    const showCopy = () => props.copyable ?? true;
    const headerLabel = () => props.title ?? props.language ?? "";

    return (
        <div
            data-pf-mdx-code-block=""
            data-language={props.language}
            style={{
                margin: "1.25rem 0",
                "border-radius": tokens().radiusMedium,
                border: `1px solid ${tokens().outlineVariant}`,
                "background-color": tokens().surfaceContainerLow,
                overflow: "hidden",
            }}
        >
            <Show when={Boolean(headerLabel() || showCopy())}>
                <div
                    data-pf-mdx-code-header=""
                    style={{
                        display: "flex",
                        "align-items": "center",
                        "justify-content": "space-between",
                        gap: "0.75rem",
                        padding: "0.375rem 0.75rem 0.375rem 1rem",
                        "border-bottom": `1px solid ${tokens().outlineVariant}`,
                        "background-color": tokens().surfaceContainer,
                    }}
                >
                    <Text
                        as="span"
                        textStyle="labelMedium"
                        style={{
                            color: tokens().onSurfaceVariant,
                            "font-family": props.title
                                ? tokens().fontMono
                                : tokens().fontPlain,
                        }}
                    >
                        {headerLabel()}
                    </Text>
                    <Show when={showCopy()}>
                        <div
                            style={{
                                display: "inline-flex",
                                "align-items": "center",
                                "flex-shrink": 0,
                            }}
                        >
                            <CopyButton
                                value={props.code}
                                size="xsmall"
                                variant="standard"
                                style={{
                                    // oxlint-disable-next-line solid/style-prop -- pureform CopyButton's `style` prop is keyed by slot name (`root`)
                                    root: { padding: "0" },
                                }}
                            />
                        </div>
                    </Show>
                </div>
            </Show>
            <pre
                style={{
                    margin: "0",
                    padding: "1rem",
                    "overflow-x": "auto",
                    "font-family": tokens().fontMono,
                    "font-size": "0.875rem",
                    "line-height": "1.65",
                    color: tokens().onSurface,
                }}
            >
                <code
                    class={
                        props.language
                            ? `language-${props.language}`
                            : undefined
                    }
                >
                    {props.code}
                </code>
            </pre>
        </div>
    );
}
