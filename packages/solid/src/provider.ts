import {
    createComponent,
    createContext,
    untrack,
    useContext,
    type Component,
    type Element as SolidElement,
} from "solid-js";

export type MDXComponents = Record<string, Component<any>>;

const MDXContext = createContext<MDXComponents>({});

/**
 * Returns the active MDX component map from the nearest `MDXProvider`, merged
 * with any inline `components` overrides.
 *
 * Called automatically by every `.mdx` module compiled with
 * `providerImportSource: "@pureform-mdx/solid/provider"`.
 */
export function useMDXComponents(components?: MDXComponents): MDXComponents {
    const context = useContext(MDXContext);
    if (!components) return context;
    return { ...context, ...components };
}

export interface MDXProviderProps {
    readonly components?: MDXComponents | undefined;
    readonly disableParentContext?: boolean | undefined;
    readonly children?: SolidElement;
}

/**
 * Solid 2 native MDX context provider. Nestable: merges `components` over any
 * enclosing `MDXProvider` unless `disableParentContext` is set.
 */
export function MDXProvider(props: MDXProviderProps): SolidElement {
    const parent = useContext(MDXContext);
    return createComponent(MDXContext, {
        value: {
            ...(untrack(() => props.disableParentContext) ? {} : parent),
            ...untrack(() => props.components),
        },
        get children() {
            return props.children;
        },
    });
}
