import { isExternalHref } from "@pureform-mdx/core";
import { Card } from "@pureform/solid-web/card";
import type { JSX } from "@solidjs/web";

export interface CardGroupProps {
    /** Number of grid columns on wider screens. Defaults to `2`. */
    readonly columns?: number | undefined;
    readonly children?: JSX.Element;
}

/** Responsive grid container for `<DocCard>` navigation cards. */
export function CardGroup(props: CardGroupProps): JSX.Element {
    const columns = () => props.columns ?? 2;
    return (
        <div
            data-pf-mdx-card-group=""
            style={{
                display: "grid",
                "grid-template-columns": `repeat(auto-fit, minmax(min(100%, ${Math.max(12, Math.floor(36 / columns()))}rem), 1fr))`,
                gap: "1rem",
                margin: "1.25rem 0",
            }}
        >
            {props.children}
        </div>
    );
}

export interface DocCardProps {
    readonly title: string;
    readonly description?: string | undefined;
    readonly href?: string | undefined;
    readonly variant?: "elevated" | "filled" | "outlined" | undefined;
    readonly children?: JSX.Element;
}

/** Documentation navigation/feature card backed by pureform's `Card`. */
export function DocCard(props: DocCardProps): JSX.Element {
    const external = () => isExternalHref(props.href);
    return (
        <Card
            variant={props.variant ?? "outlined"}
            href={props.href}
            {...(external()
                ? ({ target: "_blank", rel: "noopener noreferrer" } as object)
                : {})}
            style={{
                // oxlint-disable-next-line solid/style-prop -- pureform Card's `style` prop is keyed by slot name (`root`), not an element style
                root: {
                    "text-decoration": "none",
                    color: "inherit",
                },
            }}
            headline={props.title}
            supportingText={props.description}
        >
            {props.children}
        </Card>
    );
}
