import { Button } from "@pureform/solid-web/button";
import { Stepper } from "@pureform/solid-web/stepper";
import type { JSX } from "@solidjs/web";
import { createSignal, For, Show, untrack } from "solid-js";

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
    readonly children?: JSX.Element;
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
 *
 * ```mdx
 * <MdxStepper items={["Install", "Configure", "Run"]}>
 *   <MdxStepperStep index={0}>...</MdxStepperStep>
 *   <MdxStepperStep index={1}>...</MdxStepperStep>
 *   <MdxStepperStep index={2}>...</MdxStepperStep>
 * </MdxStepper>
 * ```
 */
export function MdxStepper(props: MdxStepperProps): JSX.Element {
    const normalized = () => props.items.map(normalizeStep);
    const showControls = () => props.showControls ?? true;
    const [step, setStep] = createSignal(untrack(() => props.defaultStep ?? 0));
    const maxStep = () => Math.max(0, normalized().length - 1);

    return (
        <div data-pf-mdx-stepper="" style={{ margin: "1.5rem 0" }}>
            <Stepper.Root
                count={normalized().length}
                step={step()}
                onStepChange={(details) => {
                    setStep(Math.min(Math.max(0, details.step), maxStep()));
                }}
                orientation={props.orientation ?? "horizontal"}
            >
                <Stepper.List aria-label={props["aria-label"] ?? "Steps"}>
                    <For each={normalized()}>
                        {(item, index) => (
                            <Stepper.Item index={index()}>
                                <Stepper.Trigger>
                                    <Stepper.Indicator>
                                        {index() + 1}
                                    </Stepper.Indicator>
                                    <Stepper.Label>{item.label}</Stepper.Label>
                                    <Show when={item.caption}>
                                        <Stepper.Caption>
                                            {item.caption}
                                        </Stepper.Caption>
                                    </Show>
                                </Stepper.Trigger>
                                <Show when={index() < normalized().length - 1}>
                                    <Stepper.Separator />
                                </Show>
                            </Stepper.Item>
                        )}
                    </For>
                </Stepper.List>
                <div style={{ "padding-top": "1rem" }}>{props.children}</div>
                <Show when={showControls()}>
                    <div
                        style={{
                            display: "flex",
                            gap: "0.5rem",
                            "margin-top": "1rem",
                        }}
                    >
                        <Button
                            size="small"
                            variant="outlined"
                            label="Back"
                            disabled={step() <= 0}
                            onClick={() => {
                                setStep((s) => Math.max(0, s - 1));
                            }}
                        />
                        <Button
                            size="small"
                            variant="filled"
                            label="Next"
                            disabled={step() >= maxStep()}
                            onClick={() => {
                                setStep((s) => Math.min(maxStep(), s + 1));
                            }}
                        />
                    </div>
                </Show>
            </Stepper.Root>
        </div>
    );
}

export interface MdxStepperStepProps {
    readonly index: number;
    readonly children?: JSX.Element;
}

/** Content panel for one step inside `<MdxStepper>`. */
export function MdxStepperStep(props: MdxStepperStepProps): JSX.Element {
    return (
        <Stepper.Content index={props.index}>{props.children}</Stepper.Content>
    );
}
