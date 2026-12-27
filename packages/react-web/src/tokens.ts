"use client";

import { resolveMdxTokens, type MdxTokens } from "@pureform-mdx/core";
import { usePureform } from "@pureform/react-web";
import { useMemo } from "react";

/**
 * Reads the host app's nearest `PureformProvider` registry and resolves
 * adapter-agnostic CSS custom property references for MDX styling.
 */
export function useMdxTokens(): MdxTokens {
    const pureform = usePureform();
    const vars = pureform.registry?.vars;
    return useMemo(() => resolveMdxTokens(vars), [vars]);
}
