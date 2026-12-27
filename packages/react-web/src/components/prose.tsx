"use client";

import {
    isExternalHref,
    type CalloutTone,
    type PureformTextStyle,
} from "@pureform-mdx/core";
import { Text } from "@pureform/react-web/text";
import type { ComponentType, CSSProperties, ReactNode } from "react";

import { Callout } from "../docs/callout";
import { useMdxTokens } from "../tokens";

export interface LinkComponentProps {
    readonly href?: string | undefined;
    readonly style?: CSSProperties | undefined;
    readonly children?: ReactNode;
    readonly [key: string]: unknown;
}

export interface ProseFactoryOptions {
    readonly paragraphTextStyle?: PureformTextStyle | undefined;
    readonly externalLinksNewTab?: boolean | undefined;
    /** Optional custom component for internal links (e.g. Next.js or TanStack Router `Link`). */
    readonly linkComponent?: ComponentType<LinkComponentProps> | undefined;
}

export function createProseComponents(
    options: ProseFactoryOptions = {},
): Record<string, ComponentType<any>> {
    const paragraphTextStyle = options.paragraphTextStyle ?? "bodyLarge";
    const externalNewTab = options.externalLinksNewTab ?? true;
    const CustomLink = options.linkComponent;

    function Paragraph({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        return (
            <Text
                as="p"
                textStyle={paragraphTextStyle}
                {...rest}
                style={{
                    display: "block",
                    marginTop: 0,
                    marginBottom: "1rem",
                    color: tokens.onSurface,
                    ...style,
                }}
            >
                {children}
            </Text>
        );
    }

    function Anchor({ href, style, children, ...rest }: LinkComponentProps) {
        const tokens = useMdxTokens();
        const linkStyle: CSSProperties = {
            color: tokens.primary,
            textDecoration: "underline",
            textUnderlineOffset: "0.2em",
            ...style,
        };

        if (isExternalHref(href)) {
            return (
                <a
                    href={href}
                    {...rest}
                    target={externalNewTab ? "_blank" : undefined}
                    rel={externalNewTab ? "noopener noreferrer" : undefined}
                    style={linkStyle}
                >
                    {children}
                </a>
            );
        }

        if (CustomLink) {
            return (
                <CustomLink href={href} {...rest} style={linkStyle}>
                    {children}
                </CustomLink>
            );
        }

        return (
            <a href={href} {...rest} style={linkStyle}>
                {children}
            </a>
        );
    }

    function Blockquote({
        style,
        children,
        "data-callout": calloutTone,
        "data-callout-title": calloutTitle,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        "data-callout"?: CalloutTone;
        "data-callout-title"?: string;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        if (calloutTone) {
            return (
                <Callout tone={calloutTone} title={calloutTitle}>
                    {children}
                </Callout>
            );
        }
        return (
            <blockquote
                {...rest}
                style={{
                    margin: "1.25rem 0",
                    padding: "0.75rem 1rem",
                    borderInlineStart: `4px solid ${tokens.primary}`,
                    backgroundColor: tokens.surfaceContainerLow,
                    color: tokens.onSurfaceVariant,
                    borderRadius: `0 ${tokens.radiusSmall} ${tokens.radiusSmall} 0`,
                    ...style,
                }}
            >
                {children}
            </blockquote>
        );
    }

    function Kbd({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        return (
            <kbd
                {...rest}
                style={{
                    fontFamily: tokens.fontMono,
                    fontSize: "0.85em",
                    padding: "0.15em 0.45em",
                    borderRadius: tokens.radiusSmall,
                    backgroundColor: tokens.surfaceContainerHigh,
                    border: `1px solid ${tokens.outlineVariant}`,
                    color: tokens.onSurface,
                    ...style,
                }}
            >
                {children}
            </kbd>
        );
    }

    function Mark({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        return (
            <mark
                {...rest}
                style={{
                    backgroundColor: tokens.primaryContainer,
                    color: tokens.onPrimaryContainer,
                    padding: "0.05em 0.25em",
                    borderRadius: "0.25em",
                    ...style,
                }}
            >
                {children}
            </mark>
        );
    }

    function Del({
        style,
        children,
        ...rest
    }: {
        style?: CSSProperties;
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        return (
            <del
                {...rest}
                style={{
                    color: tokens.onSurfaceVariant,
                    ...style,
                }}
            >
                {children}
            </del>
        );
    }

    function Strong({
        style,
        ...rest
    }: {
        style?: CSSProperties;
        [key: string]: unknown;
    }) {
        return <strong {...rest} style={{ fontWeight: 600, ...style }} />;
    }

    function Small(props: Record<string, unknown>) {
        return <Text as="small" textStyle="bodySmall" {...props} />;
    }

    return {
        p: Paragraph,
        a: Anchor,
        blockquote: Blockquote,
        kbd: Kbd,
        mark: Mark,
        del: Del,
        strong: Strong,
        small: Small,
    };
}
