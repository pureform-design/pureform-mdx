"use client";

import {
    DEFAULT_HEADING_TEXT_STYLES,
    type HeadingLevel,
    type HeadingTextStyles,
} from "@pureform-mdx/core";
import { Text } from "@pureform/react-web/text";
import type { ComponentType, CSSProperties, ReactNode } from "react";

import { useMdxTokens } from "../tokens";

const HEADING_MARGINS: Record<HeadingLevel, CSSProperties> = {
    h1: { marginTop: 0, marginBottom: "1rem", scrollMarginTop: "5rem" },
    h2: { marginTop: "2rem", marginBottom: "0.75rem", scrollMarginTop: "5rem" },
    h3: {
        marginTop: "1.5rem",
        marginBottom: "0.5rem",
        scrollMarginTop: "5rem",
    },
    h4: {
        marginTop: "1.25rem",
        marginBottom: "0.5rem",
        scrollMarginTop: "5rem",
    },
    h5: {
        marginTop: "1rem",
        marginBottom: "0.375rem",
        scrollMarginTop: "5rem",
    },
    h6: {
        marginTop: "1rem",
        marginBottom: "0.375rem",
        scrollMarginTop: "5rem",
    },
};

export interface HeadingFactoryOptions {
    readonly headings?: Partial<HeadingTextStyles> | undefined;
    readonly headingAnchors?: boolean | undefined;
}

/**
 * Creates `h1`–`h6` MDX components backed by pureform's `Text` component and
 * Material 3 typography scale.
 */
export function createHeadingComponents(
    options: HeadingFactoryOptions = {},
): Record<HeadingLevel, ComponentType<Record<string, unknown>>> {
    const styles: HeadingTextStyles = {
        ...DEFAULT_HEADING_TEXT_STYLES,
        ...options.headings,
    };
    const showAnchors = options.headingAnchors ?? true;

    const makeHeading = (
        level: HeadingLevel,
    ): ComponentType<
        Record<string, unknown> & {
            id?: string;
            style?: CSSProperties;
            children?: ReactNode;
        }
    > => {
        const textStyle = styles[level];
        const marginStyle = HEADING_MARGINS[level];
        function Heading({
            id,
            style,
            children,
            ...rest
        }: Record<string, unknown> & {
            id?: string;
            style?: CSSProperties;
            children?: ReactNode;
        }) {
            const tokens = useMdxTokens();
            return (
                <Text
                    as={level}
                    textStyle={textStyle}
                    id={id}
                    {...rest}
                    style={{
                        display: "block",
                        color: tokens.onSurface,
                        ...marginStyle,
                        ...style,
                    }}
                >
                    {children}
                    {showAnchors && id ? (
                        <a
                            href={`#${id}`}
                            aria-label={`Link to ${id}`}
                            data-pf-mdx-anchor=""
                            style={{
                                marginInlineStart: "0.4em",
                                color: tokens.onSurfaceVariant,
                                textDecoration: "none",
                                opacity: 0.65,
                                fontWeight: 400,
                            }}
                        >
                            #
                        </a>
                    ) : null}
                </Text>
            );
        }
        return Heading;
    };

    return {
        h1: makeHeading("h1"),
        h2: makeHeading("h2"),
        h3: makeHeading("h3"),
        h4: makeHeading("h4"),
        h5: makeHeading("h5"),
        h6: makeHeading("h6"),
    };
}
