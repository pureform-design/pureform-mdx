import {
    DEFAULT_HEADING_TEXT_STYLES,
    type HeadingLevel,
    type HeadingTextStyles,
} from "@pureform-mdx/core";
import { Text } from "@pureform/solid-web/text";
import type { JSX } from "@solidjs/web";
import { Show, type Component } from "solid-js";

import { useMdxTokens } from "../tokens";

const HEADING_MARGINS: Record<HeadingLevel, JSX.CSSProperties> = {
    h1: {
        "margin-top": "0",
        "margin-bottom": "1rem",
        "scroll-margin-top": "5rem",
    },
    h2: {
        "margin-top": "2rem",
        "margin-bottom": "0.75rem",
        "scroll-margin-top": "5rem",
    },
    h3: {
        "margin-top": "1.5rem",
        "margin-bottom": "0.5rem",
        "scroll-margin-top": "5rem",
    },
    h4: {
        "margin-top": "1.25rem",
        "margin-bottom": "0.5rem",
        "scroll-margin-top": "5rem",
    },
    h5: {
        "margin-top": "1rem",
        "margin-bottom": "0.375rem",
        "scroll-margin-top": "5rem",
    },
    h6: {
        "margin-top": "1rem",
        "margin-bottom": "0.375rem",
        "scroll-margin-top": "5rem",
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
): Record<HeadingLevel, Component<Record<string, unknown>>> {
    const styles: HeadingTextStyles = {
        ...DEFAULT_HEADING_TEXT_STYLES,
        ...options.headings,
    };
    const showAnchors = options.headingAnchors ?? true;

    const makeHeading = (
        level: HeadingLevel,
    ): Component<
        Record<string, unknown> & { id?: string; children?: JSX.Element }
    > => {
        const textStyle = styles[level];
        const marginStyle = HEADING_MARGINS[level];
        return (props) => {
            const tokens = useMdxTokens();
            return (
                <Text
                    as={level}
                    textStyle={textStyle}
                    {...(props as Record<string, unknown>)}
                    style={{
                        display: "block",
                        color: tokens().onSurface,
                        ...marginStyle,
                        ...(typeof props.style === "object" && props.style
                            ? (props.style as JSX.CSSProperties)
                            : {}),
                    }}
                >
                    {props.children}
                    <Show when={showAnchors && Boolean(props.id)}>
                        <a
                            href={`#${props.id}`}
                            aria-label={`Link to ${props.id}`}
                            data-pf-mdx-anchor=""
                            style={{
                                "margin-inline-start": "0.4em",
                                color: tokens().onSurfaceVariant,
                                "text-decoration": "none",
                                opacity: 0.65,
                                "font-weight": 400,
                            }}
                        >
                            #
                        </a>
                    </Show>
                </Text>
            );
        };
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
