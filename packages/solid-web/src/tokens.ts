import { resolveMdxTokens, type MdxTokens } from "@pureform-mdx/core";
import { usePureform } from "@pureform/solid-web";
import { createMemo, type Accessor } from "solid-js";

/**
 * Reads the host app's nearest `PureformProvider` registry and resolves
 * adapter-agnostic CSS custom property references for MDX styling.
 */
export function useMdxTokens(): Accessor<MdxTokens> {
    const pureform = usePureform();
    return createMemo(() => resolveMdxTokens(pureform().registry?.vars));
}
