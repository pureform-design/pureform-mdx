import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MDXProvider, useMDXComponents } from "./index";

describe("@pureform-mdx/react", () => {
    it("merges nested MDXProvider components and honors disableParentContext", () => {
        const A = () => "a";
        const B = () => "b";
        let captured: Record<string, unknown> = {};
        let isolated: Record<string, unknown> = {};

        function Reader() {
            captured = useMDXComponents();
            return null;
        }

        function IsolatedReader() {
            isolated = useMDXComponents();
            return null;
        }

        render(
            <MDXProvider components={{ a: A }}>
                <MDXProvider components={{ b: B }}>
                    <Reader />
                </MDXProvider>
                <MDXProvider components={{ b: B }} disableParentContext>
                    <IsolatedReader />
                </MDXProvider>
            </MDXProvider>,
        );

        expect(captured).toEqual({ a: A, b: B });
        expect(isolated).toEqual({ b: B });
    });
});
