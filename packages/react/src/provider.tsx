"use client";

import {
    createContext,
    use,
    useMemo,
    type ComponentType,
    type ReactNode,
} from "react";

export type MDXComponents = Record<string, ComponentType<any>>;

const MDXContext = createContext<MDXComponents>({});

/**
 * Returns the active MDX component map from the nearest `MDXProvider`, merged
 * with any inline `components` overrides.
 *
 * Called automatically by every `.mdx` module compiled with
 * `providerImportSource: "@pureform-mdx/react/provider"`.
 */
export function useMDXComponents(components?: MDXComponents): MDXComponents {
    const context = use(MDXContext);
    return useMemo(
        () => (components ? { ...context, ...components } : context),
        [context, components],
    );
}

export interface MDXProviderProps {
    readonly components?: MDXComponents | undefined;
    readonly disableParentContext?: boolean | undefined;
    readonly children?: ReactNode;
}

/**
 * React 19 native MDX context provider. Nestable: merges `components` over any
 * enclosing `MDXProvider` unless `disableParentContext` is set.
 */
export function MDXProvider({
    components,
    disableParentContext = false,
    children,
}: MDXProviderProps): ReactNode {
    const parent = use(MDXContext);
    const value = useMemo(
        () => ({
            ...(disableParentContext ? {} : parent),
            ...components,
        }),
        [disableParentContext, parent, components],
    );
    return <MDXContext value={value}>{children}</MDXContext>;
}
