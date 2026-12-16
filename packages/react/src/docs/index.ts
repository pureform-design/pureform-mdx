"use client";

import { Accordion } from "@pureform/react/accordion";
import { Badge } from "@pureform/react/badge";
import { Chip } from "@pureform/react/chip";
import { Stepper } from "@pureform/react/stepper";
import { Tabs } from "@pureform/react/tabs";

import type { MDXComponents } from "../provider";
import { Callout, type CalloutProps } from "./callout";
import {
    CardGroup,
    DocCard,
    type CardGroupProps,
    type DocCardProps,
} from "./cards";
import { CodeBlock, type CodeBlockProps } from "./code-block";
import {
    MdxAccordion,
    MdxAccordionItem,
    type MdxAccordionItemProps,
    type MdxAccordionProps,
} from "./mdx-accordion";
import {
    MdxStepper,
    MdxStepperStep,
    type MdxStepperItem,
    type MdxStepperProps,
    type MdxStepperStepProps,
} from "./mdx-stepper";
import {
    MdxTab,
    MdxTabs,
    type MdxTabItem,
    type MdxTabProps,
    type MdxTabsProps,
} from "./mdx-tabs";
import { Step, Steps, type StepProps, type StepsProps } from "./steps";

export {
    Accordion,
    Badge,
    Callout,
    CardGroup,
    Chip,
    CodeBlock,
    DocCard,
    MdxAccordion,
    MdxAccordionItem,
    MdxStepper,
    MdxStepperStep,
    MdxTab,
    MdxTabs,
    Step,
    Stepper,
    Steps,
    Tabs,
};
export type {
    CalloutProps,
    CardGroupProps,
    CodeBlockProps,
    DocCardProps,
    MdxAccordionItemProps,
    MdxAccordionProps,
    MdxStepperItem,
    MdxStepperProps,
    MdxStepperStepProps,
    MdxTabItem,
    MdxTabProps,
    MdxTabsProps,
    StepProps,
    StepsProps,
};

/**
 * Convenience map of all docs UI components ready to merge into
 * `createMdxComponents({ components: docsComponents })` or `<MDXProvider>`.
 */
export const docsComponents: MDXComponents = {
    Accordion,
    Badge,
    Callout,
    CardGroup,
    Chip,
    CodeBlock,
    DocCard,
    MdxAccordion,
    MdxAccordionItem,
    MdxStepper,
    MdxStepperStep,
    MdxTab,
    MdxTabs,
    Step,
    Stepper,
    Steps,
    Tabs,
};
