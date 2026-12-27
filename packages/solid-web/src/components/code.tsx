import { CopyButton } from "@pureform/solid-web/copy-button";
import { Text } from "@pureform/solid-web/text";
import type { JSX } from "@solidjs/web";
import {
    createContext,
    createSignal,
    Show,
    useContext,
    type Component,
} from "solid-js";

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
): Record<string, Component<any>> {
    const showCopyButton = options.copyButton ?? true;

    const Code: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const inBlock = useContext(InsideCodeBlockContext);
        const tokens = useMdxTokens();
        return (
            <Show
                when={inBlock}
                fallback={
                    <code
                        {...props}
                        style={{
                            "font-family": tokens().fontMono,
                            "font-size": "0.875em",
                            padding: "0.125em 0.375em",
                            "border-radius": tokens().radiusSmall,
                            "background-color": tokens().surfaceContainerHigh,
                            color: tokens().onSurface,
                            ...(typeof props.style === "object" && props.style
                                ? (props.style as JSX.CSSProperties)
                                : {}),
                        }}
                    >
                        {props.children}
                    </code>
                }
            >
                <code
                    {...props}
                    style={{
                        "font-family": tokens().fontMono,
                        "font-size": "0.875rem",
                        "line-height": "1.65",
                        background: "none",
                        padding: "0",
                        color: "inherit",
                        ...(typeof props.style === "object" && props.style
                            ? (props.style as JSX.CSSProperties)
                            : {}),
                    }}
                >
                    {props.children}
                </code>
            </Show>
        );
    };

    const Pre: Component<
        Record<string, unknown> & {
            "data-language"?: string;
            "data-title"?: string;
            "data-code"?: string;
            children?: JSX.Element;
        }
    > = (props) => {
        const tokens = useMdxTokens();
        const [fallbackCode, setFallbackCode] = createSignal("");
        const codeValue = () =>
            typeof props["data-code"] === "string"
                ? props["data-code"]
                : fallbackCode();
        const language = () =>
            typeof props["data-language"] === "string"
                ? props["data-language"]
                : undefined;
        const title = () =>
            typeof props["data-title"] === "string"
                ? props["data-title"]
                : undefined;
        const hasHeader = () =>
            Boolean(title() || language() || showCopyButton);

        return (
            <div
                data-pf-mdx-code-block=""
                data-language={language()}
                style={{
                    margin: "1.25rem 0",
                    "border-radius": tokens().radiusMedium,
                    border: `1px solid ${tokens().outlineVariant}`,
                    "background-color": tokens().surfaceContainerLow,
                    overflow: "hidden",
                }}
            >
                <Show when={hasHeader()}>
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
                                "font-family": title()
                                    ? tokens().fontMono
                                    : tokens().fontPlain,
                            }}
                        >
                            {title() ?? language() ?? ""}
                        </Text>
                        <Show when={showCopyButton}>
                            <div
                                style={{
                                    display: "inline-flex",
                                    "align-items": "center",
                                    "flex-shrink": 0,
                                }}
                            >
                                <CopyButton
                                    value={codeValue()}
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
                <InsideCodeBlockContext value={true}>
                    <pre
                        {...props}
                        ref={(el: HTMLPreElement) => {
                            if (typeof props["data-code"] !== "string") {
                                setFallbackCode(
                                    (el.textContent ?? "").replace(/\n$/, ""),
                                );
                            }
                        }}
                        style={{
                            margin: "0",
                            padding: "1rem",
                            "overflow-x": "auto",
                            "font-family": tokens().fontMono,
                            color: tokens().onSurface,
                            ...(typeof props.style === "object" && props.style
                                ? (props.style as JSX.CSSProperties)
                                : {}),
                        }}
                    >
                        {props.children}
                    </pre>
                </InsideCodeBlockContext>
            </div>
        );
    };

    return {
        code: Code,
        pre: Pre,
    };
}
