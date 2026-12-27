import { css } from "$css";
import { AskAiSheet, SearchDialog } from "@pureform-docs/solid-web";
import { LucideIcon } from "@pureform/icons-lucide/solid";
import { Button } from "@pureform/solid-web/button";
import { Card } from "@pureform/solid-web/card";
import { Separator } from "@pureform/solid-web/separator";
import { Text } from "@pureform/solid-web/text";
import { createFileRoute, Link } from "@tanstack/solid-router";
import {
    ArrowRight,
    Blocks,
    Code2,
    FileCode2,
    type IconNode,
    Layers,
    Palette,
    Sparkles,
} from "lucide";
import { For } from "solid-js";

import { BrandMark } from "../components/HomeShowcase";
import { SiteAppBar } from "../components/SiteAppBar";

interface FeatureItem {
    readonly title: string;
    readonly description: string;
    readonly packageName: string;
    readonly splat: string;
    readonly icon: IconNode;
}

const FEATURES: readonly FeatureItem[] = [
    {
        title: "Host Pureform token inheritance",
        description:
            "Peer-depends on your host @pureform/* packages so every MDX element inherits your registry, themes, light/dark scheme, and tokenPrefix automatically.",
        packageName: "@pureform-mdx/solid-web · react-web",
        splat: "explanation/architecture",
        icon: Palette,
    },
    {
        title: "Turnkey Vite MDX preset",
        description:
            "Auto-detects Solid 2 or React 19 and wires GFM, YAML frontmatter, heading slugs, compile-time TOC, and optional Shiki dual-theme highlighting.",
        packageName: "@pureform-mdx/vite",
        splat: "reference/vite-plugin",
        icon: Sparkles,
    },
    {
        title: "Pure-GFM progressive upgrades",
        description:
            "Write standard Markdown — GitHub alerts (> [!NOTE]), tab-grouped code fences, and <details> accordions upgrade to Pureform components at compile time.",
        packageName: "@pureform-mdx/core/rehype",
        splat: "how-to/use-docs-components",
        icon: Code2,
    },
    {
        title: "Docs UI component kit",
        description:
            "Callout, CodeBlock with CopyButton, Steps/Step, CardGroup/DocCard, MdxTabs, MdxAccordion, and MdxStepper with full Solid 2 and React 19 parity.",
        packageName: "docsComponents",
        splat: "reference/components",
        icon: Blocks,
    },
    {
        title: "MDX to Markdown downgrade",
        description:
            "Import plain GFM via ?md queries or emit .md files at build time with an extensible MDAST handler registry for LLMs and downstream tools.",
        packageName: "@pureform-mdx/core/markdown",
        splat: "how-to/downgrade-mdx-to-markdown",
        icon: FileCode2,
    },
    {
        title: "Browser-safe framework-agnostic core",
        description:
            "Runtime helpers (tokenVar, slugifyHeading, parseCodeMeta) stay browser-safe at root while AST/remark/rehype pipelines live in dedicated subpaths.",
        packageName: "@pureform-mdx/core",
        splat: "reference/core-api",
        icon: Layers,
    },
];

interface GuideCardItem {
    readonly index: string;
    readonly kind: string;
    readonly title: string;
    readonly description: string;
    readonly splat: string;
}

const GUIDE_CARDS: readonly GuideCardItem[] = [
    {
        index: "01",
        kind: "Tutorial",
        title: "Getting started with Pureform MDX",
        description:
            "Wire pureformMdx() into Vite and render your first .mdx page in Solid 2 or React 19.",
        splat: "tutorials/getting-started",
    },
    {
        index: "02",
        kind: "How-to",
        title: "Configure Vite & syntax highlighting",
        description:
            "Enable Shiki dual-theme highlighting, customize frontmatter exports, and tune rehype transforms.",
        splat: "how-to/configure-vite-plugin",
    },
    {
        index: "03",
        kind: "Reference",
        title: "Vite plugin & component API",
        description:
            "Look up pureformMdx() options, built-in HTML element mappings, and docs UI component props.",
        splat: "reference/vite-plugin",
    },
    {
        index: "04",
        kind: "Explanation",
        title: "Architecture & host consumption",
        description:
            "Understand peer dependency consumption, tokenVar resolution, and Solid 2 / React 19 parity.",
        splat: "explanation/architecture",
    },
];

const pageStyles = css({
    position: "relative",
    minHeight: "100dvh",
    overflowX: "clip",
    backgroundColor: "surface",
    color: "onSurface",
});

const brandLinkStyles = css({
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "onSurface",
    textDecoration: "none",
    fontWeight: "500",
    whiteSpace: "nowrap",
    flexShrink: "0",
});

const navLinkStyles = css({
    color: "onSurfaceVariant",
    textDecoration: "none",
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    fontWeight: "500",
    transitionProperty: "color",
    transitionDuration: "160ms",
    _hover: {
        color: "onSurface",
    },
});

const linkNoUnderlineStyles = css({
    textDecoration: "none",
});

const heroEnterStyles = css({
    animationName: "pfFadeUp",
    animationDuration: "360ms",
    animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
    animationFillMode: "both",
    _motionReduce: {
        animation: "none",
    },
});

const heroSectionStyles = css({
    position: "relative",
    overflow: "hidden",
    paddingTop: { base: "3rem", md: "6rem" },
    paddingBottom: { base: "3rem", md: "5rem" },
    paddingInline: { base: "1rem", md: "1.5rem" },
});

const heroBackdropStyles = css({
    position: "absolute",
    inset: "0",
    pointerEvents: "none",
    overflow: "hidden",
    zIndex: "0",
});

const heroAmbientWashStyles = css({
    position: "absolute",
    inset: "0",
    backgroundImage:
        "radial-gradient(ellipse 70% 55% at 50% 0%, {colors.primaryContainer} 0%, transparent 70%)",
    opacity: "0.28",
});

const heroPointerGlowStyles = css({
    position: "absolute",
    inset: "0",
    backgroundImage:
        "radial-gradient(28rem circle at var(--hero-x, 50%) var(--hero-y, 25%), {colors.primaryContainer} 0%, transparent 70%)",
    opacity: "0.22",
    transitionProperty: "opacity",
    transitionDuration: "300ms",
    _motionReduce: {
        display: "none",
    },
});

const heroGridLinesStyles = css({
    position: "absolute",
    inset: "0",
    backgroundImage:
        "linear-gradient(to right, {colors.outlineVariant} 1px, transparent 1px), linear-gradient(to bottom, {colors.outlineVariant} 1px, transparent 1px)",
    backgroundSize: "64px 64px",
    backgroundPosition: "center top",
    opacity: "0.35",
    maskImage:
        "radial-gradient(ellipse 80% 75% at 50% 35%, black 25%, transparent 100%)",
});

const heroBeamTopStyles = css({
    position: "absolute",
    top: "64px",
    left: "0",
    width: "14rem",
    height: "1px",
    opacity: "0",
    backgroundImage:
        "linear-gradient(90deg, transparent 0%, {colors.primary} 50%, transparent 100%)",
    animationName: "pfBeamX",
    animationDuration: "9s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationFillMode: "both",
    _motionReduce: {
        display: "none",
    },
});

const heroBeamBottomStyles = css({
    position: "absolute",
    top: "256px",
    left: "0",
    width: "10rem",
    height: "1px",
    opacity: "0",
    backgroundImage:
        "linear-gradient(90deg, transparent 0%, {colors.primary} 50%, transparent 100%)",
    animationName: "pfBeamX",
    animationDuration: "13s",
    animationDelay: "-5s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationFillMode: "both",
    _motionReduce: {
        display: "none",
    },
});

const heroCopyStyles = css({
    position: "relative",
    zIndex: "1",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: { base: "1.25rem", md: "1.5rem" },
    maxWidth: "46rem",
    marginInline: "auto",
    minWidth: "0",
});

const heroTitleStyles = css({
    margin: "0",
    maxWidth: "40rem",
    fontSize: { base: "2rem", sm: "2.75rem", md: "3.5rem" },
    lineHeight: "1.08",
    letterSpacing: "-0.025em",
    fontWeight: "500",
    color: "onSurface",
});

const heroSubtitleStyles = css({
    margin: "0",
    maxWidth: "38rem",
    color: "onSurfaceVariant",
    lineHeight: "1.6",
});

const heroActionsStyles = css({
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: "0.75rem",
    width: { base: "100%", sm: "auto" },
});

const sectionStyles = css({
    maxWidth: "72rem",
    marginInline: "auto",
    paddingBlock: { base: "2.5rem", md: "4rem" },
    paddingInline: { base: "1rem", md: "1.5rem" },
});

const sectionHeaderStyles = css({
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    maxWidth: "38rem",
    marginBottom: { base: "1.5rem", md: "2rem" },
});

const sectionLabelStyles = css({
    fontFamily: "mono",
    fontSize: "0.75rem",
    lineHeight: "1rem",
    color: "onSurfaceVariant",
    margin: "0",
});

const sectionTitleStyles = css({
    margin: "0",
    fontWeight: "500",
    color: "onSurface",
});

const sectionSubtitleStyles = css({
    margin: "0",
    color: "onSurfaceVariant",
});

const featuresGridStyles = css({
    display: "grid",
    gridTemplateColumns: {
        base: "minmax(0, 1fr)",
        md: "repeat(2, minmax(0, 1fr))",
    },
    gap: "1rem",
});

const cardLinkStyles = css({
    display: "block",
    textDecoration: "none",
    color: "inherit",
    height: "100%",
    minWidth: "0",
});

const featureCardStyles = css({
    height: "100%",
    minWidth: "0",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    padding: { base: "1.25rem", sm: "1.5rem" },
    borderRadius: "medium",
    backgroundColor: "surface",
    borderColor: "outlineVariant",
    transitionProperty: "border-color, background-color",
    transitionDuration: "160ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
    _hover: {
        borderColor: "outline",
        backgroundColor: "surfaceContainerLow",
    },
});

const featureCardMetaStyles = css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    minWidth: "0",
    color: "onSurfaceVariant",
});

const featureCardTitleRowStyles = css({
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    minWidth: "0",
    color: "onSurfaceVariant",
});

const monoMetaStyles = css({
    fontFamily: "mono",
    fontSize: "0.75rem",
    lineHeight: "1rem",
    color: "onSurfaceVariant",
    fontVariantNumeric: "tabular-nums",
    overflowWrap: "anywhere",
});

const cardActionRowStyles = css({
    marginTop: "auto",
    paddingTop: "0.5rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "primary",
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    fontWeight: "500",
});

const guidesGridStyles = css({
    display: "grid",
    gridTemplateColumns: {
        base: "minmax(0, 1fr)",
        sm: "repeat(2, minmax(0, 1fr))",
        lg: "repeat(4, minmax(0, 1fr))",
    },
    gap: "1rem",
});

const guideCardStyles = css({
    height: "100%",
    minWidth: "0",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "1rem",
    padding: { base: "1.25rem", sm: "1.5rem" },
    borderRadius: "medium",
    backgroundColor: "surfaceContainerLow",
    borderColor: "outlineVariant",
    transitionProperty: "border-color, background-color",
    transitionDuration: "160ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
    _hover: {
        borderColor: "outline",
        backgroundColor: "surfaceContainer",
    },
});

const guideCardHeaderStyles = css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
    marginBottom: "0.75rem",
});

const ctaPanelStyles = css({
    padding: { base: "1.25rem", md: "2.5rem" },
    borderRadius: "large",
    backgroundColor: "surfaceContainerLow",
    borderColor: "outlineVariant",
    display: "flex",
    flexDirection: { base: "column", md: "row" },
    alignItems: { base: "flex-start", md: "center" },
    justifyContent: "space-between",
    gap: "1.5rem",
});

const ctaActionsStyles = css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
});

const footerStyles = css({
    maxWidth: "72rem",
    marginInline: "auto",
    paddingBlock: "2rem",
    paddingInline: { base: "1rem", md: "1.5rem" },
    display: "flex",
    flexDirection: { base: "column", sm: "row" },
    flexWrap: "wrap",
    alignItems: { base: "flex-start", sm: "center" },
    justifyContent: "space-between",
    gap: "1rem",
    color: "onSurfaceVariant",
});

const footerLinksStyles = css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "1.5rem",
});

export const Route = createFileRoute("/")({
    head: () => ({
        meta: [
            { title: "Pureform MDX — MDX integration for Pureform" },
            {
                name: "description",
                content:
                    "Render Markdown, GFM, and MDX with your host app's Pureform components and theme tokens in Solid 2 and React 19.",
            },
        ],
    }),
    component: HomePage,
});

function HomePage() {
    const handleHeroPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget as HTMLElement;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--hero-x", `${e.clientX - rect.left}px`);
        el.style.setProperty("--hero-y", `${e.clientY - rect.top}px`);
    };

    return (
        <div class={pageStyles}>
            <SiteAppBar showNav />

            <main>
                <section
                    class={heroSectionStyles}
                    onPointerMove={handleHeroPointerMove}
                >
                    <div class={heroBackdropStyles} aria-hidden="true">
                        <div class={heroAmbientWashStyles} />
                        <div class={heroPointerGlowStyles} />
                        <div class={heroGridLinesStyles} />
                        <div class={heroBeamTopStyles} />
                        <div class={heroBeamBottomStyles} />
                    </div>

                    <div class={`${heroCopyStyles} ${heroEnterStyles}`}>
                        <Text as="h1" class={heroTitleStyles}>
                            MDX rendered with your Pureform design system
                        </Text>

                        <Text
                            as="p"
                            textStyle="bodyLarge"
                            class={heroSubtitleStyles}
                        >
                            Turnkey Vite MDX preset, Pureform element mapping,
                            pure-GFM upgrades, Markdown downgrade, and docs UI
                            components for Solid 2 and React 19
                        </Text>

                        <div class={heroActionsStyles}>
                            <Link
                                to="/docs/$"
                                params={{ _splat: "" }}
                                class={linkNoUnderlineStyles}
                            >
                                <Button variant="filled" label="Read docs" />
                            </Link>
                            <Link
                                to="/docs/$"
                                params={{
                                    _splat: "tutorials/getting-started",
                                }}
                                class={linkNoUnderlineStyles}
                            >
                                <Button
                                    variant="outlined"
                                    label="Getting started"
                                />
                            </Link>
                        </div>
                    </div>
                </section>

                <Separator />

                <section
                    class={sectionStyles}
                    aria-labelledby="features-heading"
                >
                    <div class={sectionHeaderStyles}>
                        <p class={sectionLabelStyles}>Architecture</p>
                        <Text
                            as="h2"
                            id="features-heading"
                            textStyle="headlineMedium"
                            class={sectionTitleStyles}
                        >
                            Six packages, one shared MDX pipeline
                        </Text>
                        <Text
                            as="p"
                            textStyle="bodyLarge"
                            class={sectionSubtitleStyles}
                        >
                            Framework-agnostic core and Vite preset paired with
                            mirrored Solid 2 and React 19 bindings
                        </Text>
                    </div>

                    <div class={featuresGridStyles}>
                        <For each={FEATURES}>
                            {(feature) => (
                                <Link
                                    to="/docs/$"
                                    params={{ _splat: feature.splat }}
                                    class={cardLinkStyles}
                                >
                                    <Card
                                        variant="outlined"
                                        class={{ root: featureCardStyles }}
                                    >
                                        <div class={featureCardMetaStyles}>
                                            <span
                                                class={
                                                    featureCardTitleRowStyles
                                                }
                                            >
                                                <LucideIcon
                                                    icon={feature.icon}
                                                    size={16}
                                                />
                                                <span class={monoMetaStyles}>
                                                    {feature.packageName}
                                                </span>
                                            </span>
                                        </div>
                                        <Text
                                            as="h3"
                                            textStyle="titleMedium"
                                            class={css({ fontWeight: "500" })}
                                        >
                                            {feature.title}
                                        </Text>
                                        <Text
                                            as="p"
                                            textStyle="bodyMedium"
                                            class={css({
                                                color: "onSurfaceVariant",
                                            })}
                                        >
                                            {feature.description}
                                        </Text>
                                        <span class={cardActionRowStyles}>
                                            <span>Read docs</span>
                                            <LucideIcon
                                                icon={ArrowRight}
                                                size={16}
                                            />
                                        </span>
                                    </Card>
                                </Link>
                            )}
                        </For>
                    </div>
                </section>

                <Separator />

                <section class={sectionStyles} aria-labelledby="guides-heading">
                    <div class={sectionHeaderStyles}>
                        <p class={sectionLabelStyles}>Documentation map</p>
                        <Text
                            as="h2"
                            id="guides-heading"
                            textStyle="headlineMedium"
                            class={sectionTitleStyles}
                        >
                            Diátaxis guides and reference
                        </Text>
                    </div>

                    <div class={guidesGridStyles}>
                        <For each={GUIDE_CARDS}>
                            {(guide) => (
                                <Link
                                    to="/docs/$"
                                    params={{ _splat: guide.splat }}
                                    class={cardLinkStyles}
                                >
                                    <Card
                                        variant="outlined"
                                        class={{ root: guideCardStyles }}
                                    >
                                        <div>
                                            <div class={guideCardHeaderStyles}>
                                                <span class={monoMetaStyles}>
                                                    {guide.kind}
                                                </span>
                                                <span class={monoMetaStyles}>
                                                    {guide.index}
                                                </span>
                                            </div>
                                            <Text
                                                as="h3"
                                                textStyle="titleMedium"
                                                class={css({
                                                    fontWeight: "500",
                                                })}
                                            >
                                                {guide.title}
                                            </Text>
                                            <Text
                                                as="p"
                                                textStyle="bodySmall"
                                                class={css({
                                                    marginTop: "0.5rem",
                                                    color: "onSurfaceVariant",
                                                })}
                                            >
                                                {guide.description}
                                            </Text>
                                        </div>
                                        <span class={cardActionRowStyles}>
                                            <span>Open</span>
                                            <LucideIcon
                                                icon={ArrowRight}
                                                size={16}
                                            />
                                        </span>
                                    </Card>
                                </Link>
                            )}
                        </For>
                    </div>
                </section>

                <section class={sectionStyles}>
                    <Card variant="outlined" class={{ root: ctaPanelStyles }}>
                        <div>
                            <Text
                                as="h2"
                                textStyle="headlineSmall"
                                class={sectionTitleStyles}
                            >
                                Add Pureform MDX to your Vite app
                            </Text>
                            <Text
                                as="p"
                                textStyle="bodyMedium"
                                class={css({
                                    marginTop: "0.5rem",
                                    color: "onSurfaceVariant",
                                })}
                            >
                                Follow the getting-started tutorial for Solid 2
                                or React 19, or jump straight to the API
                                reference
                            </Text>
                        </div>
                        <div class={ctaActionsStyles}>
                            <Link
                                to="/docs/$"
                                params={{ _splat: "tutorials/getting-started" }}
                                class={linkNoUnderlineStyles}
                            >
                                <Button
                                    variant="filled"
                                    label="Start tutorial"
                                />
                            </Link>
                            <Link
                                to="/docs/$"
                                params={{ _splat: "" }}
                                class={linkNoUnderlineStyles}
                            >
                                <Button
                                    variant="outlined"
                                    label="Browse docs"
                                />
                            </Link>
                        </div>
                    </Card>
                </section>
            </main>

            <Separator />

            <footer class={footerStyles}>
                <div class={brandLinkStyles}>
                    <BrandMark />
                    <Text as="span" textStyle="labelLarge">
                        Pureform MDX
                    </Text>
                </div>
                <div class={footerLinksStyles}>
                    <Link
                        to="/docs/$"
                        params={{ _splat: "" }}
                        class={navLinkStyles}
                    >
                        Documentation
                    </Link>
                    <a href="/llms.txt" class={navLinkStyles}>
                        llms.txt
                    </a>
                    <a href="/rss.xml" class={navLinkStyles}>
                        RSS
                    </a>
                    <a
                        href="https://github.com/pureform-design/pureform-mdx"
                        target="_blank"
                        rel="noopener noreferrer"
                        class={navLinkStyles}
                    >
                        GitHub
                    </a>
                </div>
            </footer>

            <SearchDialog />
            <AskAiSheet />
        </div>
    );
}
