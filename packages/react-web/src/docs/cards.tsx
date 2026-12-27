"use client";

import { isExternalHref } from "@pureform-mdx/core";
import { Card } from "@pureform/react-web/card";
import type { ReactNode } from "react";

export interface CardGroupProps {
    /** Number of grid columns on wider screens. Defaults to `2`. */
    readonly columns?: number | undefined;
    readonly children?: ReactNode;
}

/** Responsive grid container for `<DocCard>` navigation cards. */
export function CardGroup({
    columns = 2,
    children,
}: CardGroupProps): ReactNode {
    return (
        <div
            data-pf-mdx-card-group=""
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${Math.max(12, Math.floor(36 / columns))}rem), 1fr))`,
                gap: "1rem",
                margin: "1.25rem 0",
            }}
        >
            {children}
        </div>
    );
}

export interface DocCardProps {
    readonly title: string;
    readonly description?: string | undefined;
    readonly href?: string | undefined;
    readonly variant?: "elevated" | "filled" | "outlined" | undefined;
    readonly children?: ReactNode;
}

/** Documentation navigation/feature card backed by pureform's `Card`. */
export function DocCard({
    title,
    description,
    href,
    variant = "outlined",
    children,
}: DocCardProps): ReactNode {
    const external = isExternalHref(href);
    return (
        <Card
            variant={variant}
            href={href}
            {...(external
                ? ({ target: "_blank", rel: "noopener noreferrer" } as object)
                : {})}
            style={{
                root: {
                    textDecoration: "none",
                    color: "inherit",
                },
            }}
            headline={title}
            supportingText={description}
        >
            {children}
        </Card>
    );
}
