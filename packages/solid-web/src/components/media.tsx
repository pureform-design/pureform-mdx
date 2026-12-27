import { Media } from "@pureform/solid-web/media";
import { Separator } from "@pureform/solid-web/separator";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";

import { useMdxTokens } from "../tokens";

/**
 * `hr` (backed by pureform's `Separator`) and `img` (backed by pureform's `Media`).
 */
export function createMediaComponents(): Record<string, Component<any>> {
    const HorizontalRule: Component<Record<string, unknown>> = (props) => (
        <Separator
            {...props}
            style={{
                margin: "1.75rem 0",
                ...(typeof props.style === "object" && props.style
                    ? (props.style as JSX.CSSProperties)
                    : {}),
            }}
        />
    );

    const Image: Component<Record<string, unknown> & { alt?: string }> = (
        props,
    ) => {
        const tokens = useMdxTokens();
        return (
            <Media
                alt={props.alt ?? ""}
                {...props}
                style={{
                    "max-width": "100%",
                    height: "auto",
                    "border-radius": tokens().radiusMedium,
                    margin: "1rem 0",
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            />
        );
    };

    return {
        hr: HorizontalRule,
        img: Image,
    };
}
