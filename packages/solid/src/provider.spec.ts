import {
    createComponent,
    createRoot,
    type Element as SolidElement,
} from "solid-js";
import { describe, expect, it } from "vitest";

import { MDXProvider, useMDXComponents } from "./index";

const resolveTree = (node: unknown): SolidElement => {
    let current = node;
    while (typeof current === "function") {
        current = (current as () => unknown)();
    }
    return current as SolidElement;
};

describe("@pureform-mdx/solid", () => {
    it("merges nested MDXProvider components and honors disableParentContext", () => {
        const A = () => "a";
        const B = () => "b";
        let captured: Record<string, unknown> = {};
        let isolated: Record<string, unknown> = {};

        createRoot((dispose) => {
            resolveTree(
                createComponent(MDXProvider, {
                    components: { a: A },
                    get children() {
                        resolveTree(
                            createComponent(MDXProvider, {
                                components: { b: B },
                                get children() {
                                    captured = useMDXComponents();
                                    return null;
                                },
                            }),
                        );
                        resolveTree(
                            createComponent(MDXProvider, {
                                components: { b: B },
                                disableParentContext: true,
                                get children() {
                                    isolated = useMDXComponents();
                                    return null;
                                },
                            }),
                        );
                        return null;
                    },
                }),
            );
            dispose();
        });

        expect(captured).toEqual({ a: A, b: B });
        expect(isolated).toEqual({ b: B });
    });
});
