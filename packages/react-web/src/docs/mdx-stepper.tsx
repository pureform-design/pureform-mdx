"use client";

import { Button } from "@pureform/react-web/button";
import { Stepper } from "@pureform/react-web/stepper";
import { useState, type ReactNode } from "react";

export type MdxStepperItem =
    | string
    | {
          readonly label: string;
          readonly caption?: string | undefined;
      };

export interface MdxStepperProps {
    /** Step headers shown in the stepper list. */
    readonly items: readonly MdxStepperItem[];
    /** Starting step index (0-based). Defaults to `0`. */
    readonly defaultStep?: number | undefined;
    /** Stepper layout direction. Defaults to `"horizontal"`. */
    readonly orientation?: "horizontal" | "vertical" | undefined;
    /** Show Back / Next buttons below the active step panel. Defaults to `true`. */
    readonly showControls?: boolean | undefined;
    readonly "aria-label"?: string | undefined;
    readonly children?: ReactNode;
}

function normalizeStep(item: MdxStepperItem) {
    if (typeof item === "string") {
        return { label: item, caption: undefined };
    }
    return { label: item.label, caption: item.caption };
}

/**
 * Interactive step-by-step walkthrough wrapper for MDX documents backed by
 * pureform's `Stepper` compound parts.
 */
export function MdxStepper({
    items,
    defaultStep = 0,
    orientation = "horizontal",
    showControls = true,
    "aria-label": ariaLabel = "Steps",
    children,
}: MdxStepperProps): ReactNode {
    const normalized = items.map(normalizeStep);
    const maxStep = Math.max(0, normalized.length - 1);
    const [step, setStep] = useState(
        Math.min(Math.max(0, defaultStep), maxStep),
    );

    return (
        <div data-pf-mdx-stepper="" style={{ margin: "1.5rem 0" }}>
            <Stepper.Root
                count={normalized.length}
                step={step}
                onStepChange={(details) => {
                    setStep(Math.min(Math.max(0, details.step), maxStep));
                }}
                orientation={orientation}
            >
                <Stepper.List aria-label={ariaLabel}>
                    {normalized.map((item, index) => (
                        <Stepper.Item key={item.label} index={index}>
                            <Stepper.Trigger>
                                <Stepper.Indicator>
                                    {index + 1}
                                </Stepper.Indicator>
                                <Stepper.Label>{item.label}</Stepper.Label>
                                {item.caption ? (
                                    <Stepper.Caption>
                                        {item.caption}
                                    </Stepper.Caption>
                                ) : null}
                            </Stepper.Trigger>
                            {index < normalized.length - 1 ? (
                                <Stepper.Separator />
                            ) : null}
                        </Stepper.Item>
                    ))}
                </Stepper.List>
                <div style={{ paddingTop: "1rem" }}>{children}</div>
                {showControls ? (
                    <div
                        style={{
                            display: "flex",
                            gap: "0.5rem",
                            marginTop: "1rem",
                        }}
                    >
                        <Button
                            size="small"
                            variant="outlined"
                            label="Back"
                            disabled={step <= 0}
                            onClick={() => {
                                setStep((s) => Math.max(0, s - 1));
                            }}
                        />
                        <Button
                            size="small"
                            variant="filled"
                            label="Next"
                            disabled={step >= maxStep}
                            onClick={() => {
                                setStep((s) => Math.min(maxStep, s + 1));
                            }}
                        />
                    </div>
                ) : null}
            </Stepper.Root>
        </div>
    );
}

export interface MdxStepperStepProps {
    readonly index: number;
    readonly children?: ReactNode;
}

/** Content panel for one step inside `<MdxStepper>`. */
export function MdxStepperStep({
    index,
    children,
}: MdxStepperStepProps): ReactNode {
    return <Stepper.Content index={index}>{children}</Stepper.Content>;
}
