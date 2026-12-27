"use client";

import { Media } from "@pureform/react-web/media";
import { Separator } from "@pureform/react-web/separator";
import type { ComponentType, CSSProperties } from "react";

import { useMdxTokens } from "../tokens";

/**
 * `hr` (backed by pureform's `Separator`) and `img` (backed by pureform's `Media`).
 */
export function createMediaComponents(): Record<string, ComponentType<any>> {
    function HorizontalRule({
        style,
        ...rest
    }: {
        style?: CSSProperties;
        [key: string]: unknown;
    }) {
        return (
            <Separator
                {...rest}
                style={{
                    margin: "1.75rem 0",
                    ...style,
                }}
            />
        );
    }

    function Image({
        alt,
        style,
        ...rest
    }: {
        alt?: string;
        style?: CSSProperties;
        [key: string]: unknown;
    }) {
        const tokens = useMdxTokens();
        return (
            <Media
                alt={alt ?? ""}
                {...rest}
                style={{
                    maxWidth: "100%",
                    height: "auto",
                    borderRadius: tokens.radiusMedium,
                    margin: "1rem 0",
                    ...style,
                }}
            />
        );
    }

    return {
        hr: HorizontalRule,
        img: Image,
    };
}
