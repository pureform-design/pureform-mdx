"use client";

import { CopyButton } from "@pureform/react-web/copy-button";
import { Text } from "@pureform/react-web/text";
import {
    createContext,
    use,
    useCallback,
    useState,
    type ComponentType,
    type CSSProperties,
    type ReactNode,
} from "react";

import { useMdxTokens } from "../tokens";

const InsideCodeBlockContext = createContext(false);

export interface CodeFactoryOptions {
    /** Show pureform's `CopyButton` on fenced code blocks. Defaults to `true`. */
    readonly copyButton?: boolean | undefined;
}

/**
 * `code` and `pre` MDX components. Fenced code blocks render in a pureform
 * token-styled container with optional title/language header and pureform's
 * `CopyButton`.
 */
export function createCodeComponents(
    options: CodeFactoryOptions = {},
): Record<string, ComponentType<any>> {
    const showCopyButton = options.copyButton ?? true;

    function Code({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const inBlock = use(InsideCodeBlockContext);
        const tokens = useMdxTokens();
        if (inBlock) {
            return (
                <code
                    {...rest}
                    style={{
                        fontFamily: tokens.fontMono,
                        fontSize: "0.875rem",
                        lineHeight: 1.65,
                        background: "none",
                        padding: 0,
                        color: "inherit",
                        ...style,
                    }}
                >
                    {children}
                </code>
            );
        }
        return (
            <code
                {...rest}
                style={{
                    fontFamily: tokens.fontMono,
                    fontSize: "0.875em",
                    padding: "0.125em 0.375em",
                    borderRadius: tokens.radiusSmall,
                    backgroundColor: tokens.surfaceContainerHigh,
                    color: tokens.onSurface,
                    ...style,
                }}
            >
                {children}
            </code>
        );
    }

    function Pre({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        "data-language"?: string;
        "data-title"?: string;
        "data-code"?: string;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        const dataCode =
            typeof rest["data-code"] === "string"
                ? rest["data-code"]
                : undefined;
        const [fallbackCode, setFallbackCode] = useState("");
        const preRef = useCallback(
            (el: HTMLPreElement | null) => {
                if (el && dataCode === undefined) {
                    setFallbackCode((el.textContent ?? "").replace(/\n$/, ""));
                }
            },
            [dataCode],
        );

        const codeValue = dataCode ?? fallbackCode;
        const language =
            typeof rest["data-language"] === "string"
                ? rest["data-language"]
                : undefined;
        const title =
            typeof rest["data-title"] === "string"
                ? rest["data-title"]
                : undefined;
        const hasHeader = Boolean(title || language || showCopyButton);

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
                {hasHeader ? (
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
                            {title ?? language ?? ""}
                        </Text>
                        {showCopyButton ? (
                            <div
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    flexShrink: 0,
                                }}
                            >
                                <CopyButton
                                    value={codeValue}
                                    size="xsmall"
                                    variant="standard"
                                    style={{ root: { padding: 0 } }}
                                />
                            </div>
                        ) : null}
                    </div>
                ) : null}
                <InsideCodeBlockContext value={true}>
                    <pre
                        ref={preRef}
                        {...rest}
                        style={{
                            margin: 0,
                            padding: "1rem",
                            overflowX: "auto",
                            fontFamily: tokens.fontMono,
                            color: tokens.onSurface,
                            ...style,
                        }}
                    >
                        {children}
                    </pre>
                </InsideCodeBlockContext>
            </div>
        );
    }

    return {
        code: Code,
        pre: Pre,
    };
}
