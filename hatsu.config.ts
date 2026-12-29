import { defineConfig } from "@hatsu-js/config";
import { githubActions } from "@hatsu-js/presets";

const INDEPENDENT_NPM_GROUPS = [
    // @anchor:new-independent-npm-package
] as const;

const npmTargets = (tag: string) => ({
    npm: { tag },
    ...Object.fromEntries(
        INDEPENDENT_NPM_GROUPS.map((entry: { id: string }) => [
            entry.id,
            { tag },
        ]),
    ),
});

export default defineConfig(githubActions(), {
    repository: {
        forge: "github",
        owner: "pureform-design",
        name: "pureform-mdx",
        baseBranch: "main",
    },
    engine: {
        adapter: "git-cliff",
    },
    channels: [
        {
            name: "rc",
            rank: 1,
            preRelease: "-rc.N",
            supports: ["major", "minor", "patch"],
            targets: {
                ...npmTargets("next"),
                "cloudflare-pages": { exact: false, tag: "next" },
                "github-release": { exact: true },
            },
        },
        {
            name: "stable",
            rank: 2,
            supports: ["major", "minor", "patch"],
            targets: {
                ...npmTargets("latest"),
                "cloudflare-pages": { exact: false, tag: "latest" },
                "github-release": { exact: true },
            },
        },
    ],
    versioning: {
        groups: {
            core: {
                role: "driver",
                versionSource: "package.json",
                trigger: {
                    from: "paths",
                    include: [
                        "packages/core/**",
                        "packages/vite/**",
                        "packages/solid/**",
                        "packages/solid-web/**",
                        "packages/react/**",
                        "packages/react-web/**",
                        // @anchor:new-core-trigger
                    ],
                },
                tag: "v{{version}}",
                files: [
                    { path: "package.json", kind: "manifest" },
                    { path: "packages/core/package.json", kind: "manifest" },
                    { path: "packages/vite/package.json", kind: "manifest" },
                    { path: "packages/solid/package.json", kind: "manifest" },
                    {
                        path: "packages/solid-web/package.json",
                        kind: "manifest",
                    },
                    { path: "packages/react/package.json", kind: "manifest" },
                    {
                        path: "packages/react-web/package.json",
                        kind: "manifest",
                    },
                    // @anchor:new-core-manifest
                    {
                        path: "bun.lock",
                        kind: "lockfile",
                        refresh: ["bun", "install", "--lockfile-only"],
                    },
                ],
                changelog: { path: "CHANGELOG.md", rollup: true },
            },
            // @anchor:new-independent-package
            // @anchor:new-tooling-package
        },
    },
    releasePr: {
        enabled: true,
        defaultChannel: "rc",
        sync: {
            enabled: true,
            autoOpen: false,
        },
    },
    tagging: {
        requiredChecks: [{ name: "CI Passed" }],
    },
    ci: {
        adapter: "github-actions",
        node: "26",
        cli: {
            version: "0.12.0",
            integrity: "sha256-mf/cfQ4e/ITnK2krHX5h81Q3xIj5EOA1puHfOEjmwVM=",
        },
    },
    publish: {
        enabled: true,
        verify: [["bun", "run", "build:packages"]],
        publishers: [
            {
                id: "npm",
                adapter: "npm",
                order: 1,
                groups: ["core"],
                options: {
                    provenance: true,
                    packages: [
                        { name: "@pureform-mdx/core", dir: "packages/core" },
                        { name: "@pureform-mdx/vite", dir: "packages/vite" },
                        { name: "@pureform-mdx/solid", dir: "packages/solid" },
                        {
                            name: "@pureform-mdx/solid-web",
                            dir: "packages/solid-web",
                        },
                        { name: "@pureform-mdx/react", dir: "packages/react" },
                        {
                            name: "@pureform-mdx/react-web",
                            dir: "packages/react-web",
                        },
                        // @anchor:new-core-npm-package
                    ],
                },
            },
            ...INDEPENDENT_NPM_GROUPS.map(
                (entry: { id: string; group: string; dir: string }, index) => ({
                    id: entry.id,
                    adapter: "npm" as const,
                    order: index + 2,
                    groups: [entry.group],
                    options: {
                        provenance: true,
                        packages: [{ name: entry.group, dir: entry.dir }],
                    },
                }),
            ),
            {
                id: "cloudflare-pages",
                adapter: "cloudflare-pages",
                order: 50,
                groups: ["core"],
                build: ["bun", "tooling/build-docs.ts"],
                options: {
                    projects: [
                        {
                            name: "pureform-mdx",
                            dir: "apps/docs/dist/client",
                            branchMap: {
                                latest: "main",
                            },
                        },
                    ],
                    credentials: {
                        apiToken: { secret: "CLOUDFLARE_API_TOKEN" },
                        accountId: { var: "CLOUDFLARE_ACCOUNT_ID" },
                    },
                },
            },
            {
                id: "github-release",
                adapter: "github-release",
                order: 100,
                options: {
                    generateNotes: true,
                },
            },
        ],
    },
});
