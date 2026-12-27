import { Text } from "@pureform/solid-web/text";
import type { JSX } from "@solidjs/web";
import { createContext, Show, useContext } from "solid-js";

import { useMdxTokens } from "../tokens";

const StepsCounterContext = createContext<(() => number) | undefined>(
    undefined,
);

export interface StepsProps {
    readonly children?: JSX.Element;
}

/**
 * Vertical all-visible numbered step guide for documentation pages.
 * For an interactive wizard where one step is active at a time, use `MdxStepper` / `Stepper`.
 */
export function Steps(props: StepsProps): JSX.Element {
    const tokens = useMdxTokens();
    let count = 0;
    const nextStep = () => ++count;

    return (
        <StepsCounterContext value={nextStep}>
            <ol
                data-pf-mdx-steps=""
                style={{
                    "list-style": "none",
                    margin: "1.5rem 0",
                    padding: "0",
                    display: "flex",
                    "flex-direction": "column",
                    gap: "1.25rem",
                    "border-inline-start": `2px solid ${tokens().outlineVariant}`,
                    "margin-inline-start": "0.875rem",
                    "padding-inline-start": "1.5rem",
                }}
            >
                {props.children}
            </ol>
        </StepsCounterContext>
    );
}

export interface StepProps {
    readonly title?: string | undefined;
    readonly step?: number | undefined;
    readonly children?: JSX.Element;
}

/** A single numbered step inside `<Steps>`. */
export function Step(props: StepProps): JSX.Element {
    const tokens = useMdxTokens();
    const nextStep = useContext(StepsCounterContext);
    const autoStep = nextStep?.();
    const stepNumber = () => props.step ?? autoStep;

    return (
        <li
            data-pf-mdx-step=""
            style={{
                position: "relative",
            }}
        >
            <Show when={stepNumber() !== undefined}>
                <span
                    aria-hidden="true"
                    data-pf-mdx-step-badge=""
                    style={{
                        position: "absolute",
                        "inset-inline-start": "-2.4375rem",
                        top: "0",
                        width: "1.75rem",
                        height: "1.75rem",
                        "border-radius": "9999px",
                        display: "inline-flex",
                        "align-items": "center",
                        "justify-content": "center",
                        "font-size": "0.8125rem",
                        "font-weight": 600,
                        "background-color": tokens().primaryContainer,
                        color: tokens().onPrimaryContainer,
                        border: `2px solid ${tokens().surface}`,
                    }}
                >
                    {stepNumber()}
                </span>
            </Show>
            <Show when={props.title}>
                <Text
                    as="div"
                    textStyle="titleMedium"
                    style={{
                        display: "block",
                        "margin-bottom": "0.375rem",
                        color: tokens().onSurface,
                    }}
                >
                    {props.title}
                </Text>
            </Show>
            <div>{props.children}</div>
        </li>
    );
}
