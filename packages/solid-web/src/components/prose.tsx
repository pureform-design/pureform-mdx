import {
    isExternalHref,
    type CalloutTone,
    type PureformTextStyle,
} from "@pureform-mdx/core";
import { Text } from "@pureform/solid-web/text";
import { Dynamic, type JSX } from "@solidjs/web";
import { Show, type Component } from "solid-js";

import { Callout } from "../docs/callout";
import { useMdxTokens } from "../tokens";

export interface LinkComponentProps {
    readonly href?: string | undefined;
    readonly children?: JSX.Element;
    readonly [key: string]: unknown;
}

export interface ProseFactoryOptions {
    readonly paragraphTextStyle?: PureformTextStyle | undefined;
    readonly externalLinksNewTab?: boolean | undefined;
    /** Optional custom component for internal links (e.g. TanStack Router's `Link`). */
    readonly linkComponent?: Component<LinkComponentProps> | undefined;
}

export function createProseComponents(
    options: ProseFactoryOptions = {},
): Record<string, Component<any>> {
    const paragraphTextStyle = options.paragraphTextStyle ?? "bodyLarge";
    const externalNewTab = options.externalLinksNewTab ?? true;
    const CustomLink = options.linkComponent;

    const Paragraph: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const tokens = useMdxTokens();
        return (
            <Text
                as="p"
                textStyle={paragraphTextStyle}
                {...props}
                style={{
                    display: "block",
                    "margin-top": "0",
                    "margin-bottom": "1rem",
                    color: tokens().onSurface,
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </Text>
        );
    };

    const Anchor: Component<LinkComponentProps> = (props) => {
        const tokens = useMdxTokens();
        const external = () => isExternalHref(props.href);
        const linkStyle = (): JSX.CSSProperties => ({
            color: tokens().primary,
            "text-decoration": "underline",
            "text-underline-offset": "0.2em",
            ...(typeof props.style === "object" && props.style
                ? (props.style as JSX.CSSProperties)
                : {}),
        });

        return (
            <Show
                when={external()}
                fallback={
                    CustomLink ? (
                        <Dynamic
                            component={CustomLink}
                            {...props}
                            style={linkStyle()}
                        />
                    ) : (
                        <a {...props} style={linkStyle()}>
                            {props.children}
                        </a>
                    )
                }
            >
                <a
                    {...props}
                    target={externalNewTab ? "_blank" : undefined}
                    rel={externalNewTab ? "noopener noreferrer" : undefined}
                    style={linkStyle()}
                >
                    {props.children}
                </a>
            </Show>
        );
    };

    const Blockquote: Component<
        Record<string, unknown> & {
            "data-callout"?: CalloutTone;
            "data-callout-title"?: string;
            children?: JSX.Element;
        }
    > = (props) => {
        const tokens = useMdxTokens();
        return (
            <Show
                when={props["data-callout"]}
                fallback={
                    <blockquote
                        {...props}
                        style={{
                            margin: "1.25rem 0",
                            padding: "0.75rem 1rem",
                            "border-inline-start": `4px solid ${tokens().primary}`,
                            "background-color": tokens().surfaceContainerLow,
                            color: tokens().onSurfaceVariant,
                            "border-radius": `0 ${tokens().radiusSmall} ${tokens().radiusSmall} 0`,
                            ...(typeof props.style === "object" && props.style
                                ? (props.style as JSX.CSSProperties)
                                : {}),
                        }}
                    >
                        {props.children}
                    </blockquote>
                }
            >
                {(tone) => (
                    <Callout tone={tone()} title={props["data-callout-title"]}>
                        {props.children}
                    </Callout>
                )}
            </Show>
        );
    };

    const Kbd: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const tokens = useMdxTokens();
        return (
            <kbd
                {...props}
                style={{
                    "font-family": tokens().fontMono,
                    "font-size": "0.85em",
                    padding: "0.15em 0.45em",
                    "border-radius": tokens().radiusSmall,
                    "background-color": tokens().surfaceContainerHigh,
                    border: `1px solid ${tokens().outlineVariant}`,
                    color: tokens().onSurface,
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </kbd>
        );
    };

    const Mark: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const tokens = useMdxTokens();
        return (
            <mark
                {...props}
                style={{
                    "background-color": tokens().primaryContainer,
                    color: tokens().onPrimaryContainer,
                    padding: "0.05em 0.25em",
                    "border-radius": "0.25em",
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </mark>
        );
    };

    const Del: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const tokens = useMdxTokens();
        return (
            <del
                {...props}
                style={{
                    color: tokens().onSurfaceVariant,
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </del>
        );
    };

    const Strong: Component<Record<string, unknown>> = (props) => (
        <strong {...props} style={{ "font-weight": 600 }} />
    );
    const Em: Component<Record<string, unknown>> = (props) => <em {...props} />;
    const Small: Component<Record<string, unknown>> = (props) => (
        <Text as="small" textStyle="bodySmall" {...props} />
    );
    const Abbr: Component<Record<string, unknown>> = (props) => (
        <abbr {...props} />
    );
    const Sub: Component<Record<string, unknown>> = (props) => (
        <sub {...props} />
    );
    const Sup: Component<Record<string, unknown>> = (props) => (
        <sup {...props} />
    );
    const Br: Component<Record<string, unknown>> = (props) => <br {...props} />;

    return {
        p: Paragraph,
        a: Anchor,
        blockquote: Blockquote,
        kbd: Kbd,
        mark: Mark,
        del: Del,
        strong: Strong,
        em: Em,
        small: Small,
        abbr: Abbr,
        sub: Sub,
        sup: Sup,
        br: Br,
    };
}
