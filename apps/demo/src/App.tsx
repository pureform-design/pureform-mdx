/// <reference types="@pureform-mdx/solid-web/mdx" />
/// <reference types="@pureform/bundler/client-web" />

import {
    MDXProvider,
    createMdxComponents,
    docsComponents,
    type LinkComponentProps,
} from "@pureform-mdx/solid-web";
import { PureformProvider } from "@pureform/solid-web";
import { Button } from "@pureform/solid-web/button";
import { Text } from "@pureform/solid-web/text";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createSignal } from "solid-js";
import { registry } from "virtual:pureform/registry";

import * as ComponentsDoc from "./content/components.mdx";
import * as GettingStartedDoc from "./content/getting-started.mdx";

type PageSlug = "getting-started" | "components";
type ThemeName = undefined | "teal" | "amber";

const PAGES = {
    "getting-started": GettingStartedDoc,
    components: ComponentsDoc,
} as const;

function pageFromPath(pathname: string): PageSlug {
    const clean = pathname.replace(/^\/+|\/+$/g, "");
    return clean === "components" ? "components" : "getting-started";
}

export function App(): JSX.Element {
    const [page, setPage] = createSignal<PageSlug>(
        pageFromPath(window.location.pathname),
    );
    const [scheme, setScheme] = createSignal<"light" | "dark">("light");
    const [theme, setTheme] = createSignal<ThemeName>(undefined);

    createEffect(
        () => scheme(),
        (s) => {
            const root = document.documentElement;
            root.classList.toggle("dark", s === "dark");
            root.classList.toggle("light", s === "light");
        },
    );

    const goToPage = (target: PageSlug, hash?: string) => {
        setPage(target);
        const url = target === "getting-started" ? "/" : `/${target}`;
        window.history.pushState(null, "", hash ? `${url}#${hash}` : url);
        if (hash) {
            requestAnimationFrame(() => {
                document
                    .getElementById(hash)
                    ?.scrollIntoView({ behavior: "smooth" });
            });
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    const navigate = (href: string | undefined, event: MouseEvent) => {
        if (!href) return;
        const clean = href.replace(/^\.\//, "").replace(/^\/+/, "");
        const [pathPart, hashPart] = clean.split("#");
        if (pathPart === "getting-started" || pathPart === "components") {
            event.preventDefault();
            goToPage(pathPart, hashPart);
        }
    };

    const handleShellClick = (event: MouseEvent) => {
        if (
            event.defaultPrevented ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }
        const anchor = (event.target as HTMLElement | null)?.closest("a");
        if (!anchor) return;
        const href = anchor.getAttribute("href");
        if (href) navigate(href, event);
    };

    const DemoLink = (props: LinkComponentProps) => (
        <a {...props} onClick={(e: MouseEvent) => navigate(props.href, e)}>
            {props.children}
        </a>
    );

    const mdxComponents = createMdxComponents({
        linkComponent: DemoLink,
        interactiveTaskLists: true,
        components: docsComponents,
    });

    const currentDoc = () => PAGES[page()];

    return (
        <PureformProvider registry={registry} theme={theme()}>
            <div class="demo-shell" onClick={handleShellClick}>
                <header class="demo-topbar">
                    <div class="demo-brand">
                        <Text as="span" textStyle="titleLarge">
                            pureform-mdx
                        </Text>
                        <Text
                            as="span"
                            textStyle="labelMedium"
                            style={{ opacity: 0.7 }}
                        >
                            Demo Site
                        </Text>
                    </div>
                    <div class="demo-controls">
                        <Button
                            size="small"
                            variant={
                                theme() === undefined ? "filled" : "outlined"
                            }
                            label="Default"
                            onClick={() => {
                                setTheme(undefined);
                            }}
                        />
                        <Button
                            size="small"
                            variant={theme() === "teal" ? "filled" : "outlined"}
                            label="Teal"
                            onClick={() => {
                                setTheme("teal");
                            }}
                        />
                        <Button
                            size="small"
                            variant={
                                theme() === "amber" ? "filled" : "outlined"
                            }
                            label="Amber"
                            onClick={() => {
                                setTheme("amber");
                            }}
                        />
                        <Button
                            size="small"
                            variant="tonal"
                            label={
                                scheme() === "light"
                                    ? "Dark mode"
                                    : "Light mode"
                            }
                            onClick={() => {
                                setScheme((s) =>
                                    s === "light" ? "dark" : "light",
                                );
                            }}
                        />
                    </div>
                </header>

                <div class="demo-grid">
                    <nav class="demo-sidebar" aria-label="Documentation">
                        <Text
                            as="div"
                            textStyle="labelLarge"
                            class="demo-nav-heading"
                        >
                            Pages
                        </Text>
                        <button
                            type="button"
                            class="demo-nav-item"
                            data-active={
                                page() === "getting-started" ? "" : undefined
                            }
                            onClick={() => goToPage("getting-started")}
                        >
                            {typeof GettingStartedDoc.frontmatter.title ===
                            "string"
                                ? GettingStartedDoc.frontmatter.title
                                : "Getting Started"}
                        </button>
                        <button
                            type="button"
                            class="demo-nav-item"
                            data-active={
                                page() === "components" ? "" : undefined
                            }
                            onClick={() => goToPage("components")}
                        >
                            {typeof ComponentsDoc.frontmatter.title === "string"
                                ? ComponentsDoc.frontmatter.title
                                : "Components"}
                        </button>
                    </nav>

                    <main class="demo-article">
                        <MDXProvider components={mdxComponents}>
                            <Show
                                when={page() === "getting-started"}
                                fallback={<ComponentsDoc.default />}
                            >
                                <GettingStartedDoc.default />
                            </Show>
                        </MDXProvider>
                    </main>

                    <aside class="demo-toc" aria-label="On this page">
                        <Text
                            as="div"
                            textStyle="labelLarge"
                            class="demo-nav-heading"
                        >
                            On this page
                        </Text>
                        <ul class="demo-toc-list">
                            <For each={currentDoc().toc}>
                                {(entry) => (
                                    <li
                                        style={{
                                            "padding-inline-start": `${(entry.depth - 2) * 0.75}rem`,
                                        }}
                                    >
                                        <a href={`#${entry.id}`}>
                                            {entry.title}
                                        </a>
                                    </li>
                                )}
                            </For>
                        </ul>
                    </aside>
                </div>
            </div>
        </PureformProvider>
    );
}
