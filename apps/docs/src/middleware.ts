import { createDocsMiddleware } from "@pureform-docs/solid-start";
import type { StartMiddleware } from "@solidjs/vite-plugin";

import { docsSource, searchEngine } from "./docs";

const SITE_URL =
    import.meta.env.VITE_SITE_URL ??
    "https://view-prod-kdwax6t1ef.launchpad.dpdns.org";

const docsMiddleware = createDocsMiddleware({
    source: docsSource,
    searchEngine,
    llmsOptions: {
        siteUrl: SITE_URL,
        title: "Pureform MDX",
        description:
            "Comprehensive MDX integration for @pureform with built-in Markdown element mapping, pure-GFM upgrades, Markdown downgrade, and Solid 2 / React 19 docs UI components.",
    },
    sitemapOptions: {
        siteUrl: SITE_URL,
    },
    feedOptions: {
        siteUrl: SITE_URL,
        title: "Pureform MDX",
        description:
            "Comprehensive MDX integration for @pureform with built-in Markdown element mapping, pure-GFM upgrades, Markdown downgrade, and Solid 2 / React 19 docs UI components.",
    },
});

const middleware: StartMiddleware = async (event, next) => {
    const response = await docsMiddleware(event, next);
    return response ?? next();
};

export default [middleware] satisfies StartMiddleware[];
