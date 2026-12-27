"use client";

import { CopyButton } from "@pureform/react-web/copy-button";
import { Text } from "@pureform/react-web/text";
import type { ReactNode } from "react";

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
export function CodeBlock({
    code,
    language,
    title,
    copyable = true,
}: CodeBlockProps): ReactNode {
    const tokens = useMdxTokens();
    const headerLabel = title ?? language ?? "";

    return (
        <div
            data-pf-mdx-code-block=""
            data-language={language}
            style={{
                margin: "1.25rem 0",
                borderRadius: tokens.radiusMedium,
                border: `1px solid ${tokens.outlineVariant}`,
                backgroundColor: tokens.surfaceContainerLow,
                overflow: "hidden",
            }}
        >
            {headerLabel || copyable ? (
                <div
                    data-pf-mdx-code-header=""
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                        padding: "0.375rem 0.75rem 0.375rem 1rem",
                        borderBottom: `1px solid ${tokens.outlineVariant}`,
                        backgroundColor: tokens.surfaceContainer,
                    }}
                >
                    <Text
                        as="span"
                        textStyle="labelMedium"
                        style={{
                            color: tokens.onSurfaceVariant,
                            fontFamily: title
                                ? tokens.fontMono
                                : tokens.fontPlain,
                        }}
                    >
                        {headerLabel}
                    </Text>
                    {copyable ? (
                        <div
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                flexShrink: 0,
                            }}
                        >
                            <CopyButton
                                value={code}
                                size="xsmall"
                                variant="standard"
                                style={{ root: { padding: 0 } }}
                            />
                        </div>
                    ) : null}
                </div>
            ) : null}
            <pre
                style={{
                    margin: 0,
                    padding: "1rem",
                    overflowX: "auto",
                    fontFamily: tokens.fontMono,
                    fontSize: "0.875rem",
                    lineHeight: 1.65,
                    color: tokens.onSurface,
                }}
            >
                <code className={language ? `language-${language}` : undefined}>
                    {code}
                </code>
            </pre>
        </div>
    );
}
