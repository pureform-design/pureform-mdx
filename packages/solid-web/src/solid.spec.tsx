import { PureformProvider } from "@pureform/solid-web";
import { createWebRegistry } from "@pureform/styling-web";
import { render, cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";

import {
    Callout,
    CardGroup,
    CodeBlock,
    createMdxComponents,
    DocCard,
    MDXProvider,
    Step,
    Steps,
    useMDXComponents,
} from "./index";

// Minimal host registry providing pureform component classes + custom tokenPrefix
// to verify @pureform-mdx/solid consumes the host app's PureformProvider.
function stubFactory(prefix: string, parts: readonly string[]) {
    const classes: Record<string, { class: string }> = {};
    for (const part of parts) {
        classes[part] = { class: `${prefix}-${part}` };
    }
    return () => classes;
}

const hostRegistry = createWebRegistry(
    {
        text: stubFactory("pf-text", ["root"]),
        separator: stubFactory("pf-sep", ["root"]),
        media: stubFactory("pf-media", ["root"]),
        dataTable: stubFactory("pf-table", [
            "root",
            "header",
            "body",
            "footer",
            "headerRow",
            "row",
            "alternateRow",
            "footerRow",
            "headerCell",
            "cell",
            "footerCell",
        ]),
        checkbox: stubFactory("pf-checkbox", [
            "root",
            "touchTarget",
            "input",
            "box",
            "checkIcon",
            "indeterminateIcon",
        ]),
        iconButton: stubFactory("pf-icon-btn", ["root", "touchTarget", "icon"]),
        card: stubFactory("pf-card", [
            "root",
            "touchTarget",
            "actionArea",
            "media",
            "header",
            "avatar",
            "headerText",
            "headline",
            "subhead",
            "headerAction",
            "content",
            "supportingText",
            "actions",
            "footer",
        ]),
    },
    { vars: { tokenPrefix: "pf" } },
);

afterEach(cleanup);

describe("@pureform-mdx/solid", () => {
    it("provides and merges MDX components through MDXProvider", () => {
        const CustomP = (props: { children?: string }) => (
            <p data-custom="true">{props.children}</p>
        );
        let captured: Record<string, unknown> = {};

        function Reader() {
            captured = useMDXComponents({ span: () => <span /> });
            const P = captured.p as typeof CustomP;
            return <P>Hello</P>;
        }

        const { container } = render(() => (
            <MDXProvider components={{ p: CustomP }}>
                <Reader />
            </MDXProvider>
        ));

        expect(
            container.querySelector("p[data-custom='true']")?.textContent,
        ).toBe("Hello");
        expect(captured.span).toBeTypeOf("function");
    });

    it("renders builtin MDX elements with host pureform components and tokens", () => {
        const CustomLink = (props: {
            href?: string | undefined;
            children?: unknown;
        }) => (
            <a data-spa-link={props.href} href={props.href}>
                {props.children as string}
            </a>
        );
        const c = createMdxComponents({ linkComponent: CustomLink });
        const H1 = c.h1!;
        const P = c.p!;
        const A = c.a!;
        const Hr = c.hr!;
        const Img = c.img!;
        const Table = c.table!;
        const Thead = c.thead!;
        const Tbody = c.tbody!;
        const Tr = c.tr!;
        const Th = c.th!;
        const Td = c.td!;
        const Pre = c.pre!;
        const Code = c.code!;
        const Input = c.input!;

        const { container } = render(() => (
            <PureformProvider registry={hostRegistry}>
                <H1 id="welcome">Welcome</H1>
                <P>
                    Read the <A href="/docs/start">guide</A> or{" "}
                    <A href="https://example.com">external</A> with{" "}
                    <Code>inline()</Code>.
                </P>
                <Hr />
                <Img src="/hero.png" alt="Hero" />
                <Table>
                    <Thead>
                        <Tr>
                            <Th>Col</Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        <Tr>
                            <Td>Val</Td>
                        </Tr>
                    </Tbody>
                </Table>
                <Pre
                    data-language="ts"
                    data-title="app.ts"
                    data-code="const x = 1;"
                >
                    <Code class="language-ts">const x = 1;</Code>
                </Pre>
                <Input type="checkbox" checked={true} disabled={true} />
            </PureformProvider>
        ));

        const h1 = container.querySelector("h1");
        expect(h1?.className).toContain("pf-text-root");
        expect(
            h1?.querySelector("a[data-pf-mdx-anchor]")?.getAttribute("href"),
        ).toBe("#welcome");

        const p = container.querySelector("p");
        expect(p?.className).toContain("pf-text-root");

        expect(
            container.querySelector("a[data-spa-link='/docs/start']"),
        ).not.toBeNull();
        const extLink = container.querySelector(
            "a[href='https://example.com']",
        );
        expect(extLink?.getAttribute("target")).toBe("_blank");
        expect(extLink?.getAttribute("rel")).toBe("noopener noreferrer");

        expect(container.querySelector("hr")?.className).toContain(
            "pf-sep-root",
        );
        expect(container.querySelector("img")?.className).toContain(
            "pf-media-root",
        );

        expect(container.querySelector("table")?.className).toContain(
            "pf-table-root",
        );
        expect(container.querySelector("th")?.className).toContain(
            "pf-table-headerCell",
        );
        expect(container.querySelector("td")?.className).toContain(
            "pf-table-cell",
        );

        // Pre renders header + CopyButton (backed by pureform IconButton)
        expect(
            container.querySelector("[data-pf-mdx-code-header]")?.textContent,
        ).toContain("app.ts");
        expect(
            container.querySelector("button.pf-icon-btn-root"),
        ).not.toBeNull();

        // GFM checkbox renders pureform Checkbox
        expect(container.querySelector(".pf-checkbox-root")).not.toBeNull();
    });

    it("renders docs UI components built on pureform", () => {
        const { container } = render(() => (
            <PureformProvider registry={hostRegistry}>
                <Callout tone="tip" title="Pro Tip">
                    Use Pureform tokens.
                </Callout>
                <CodeBlock code="bun add @pureform/solid-web" language="bash" />
                <Steps>
                    <Step title="Install">Run bun install</Step>
                </Steps>
                <CardGroup>
                    <DocCard
                        title="Getting Started"
                        description="Quick setup"
                        href="/docs/start"
                    />
                </CardGroup>
            </PureformProvider>
        ));

        const callout = container.querySelector(
            "aside[data-pf-mdx-callout='tip']",
        );
        expect(callout?.className).toContain("pf-card-root");
        expect(callout?.textContent).toContain("Pro Tip");

        expect(container.querySelector("[data-pf-mdx-steps]")).not.toBeNull();
        expect(
            container.querySelector("a.pf-card-root")?.getAttribute("href"),
        ).toBe("/docs/start");
    });
});
