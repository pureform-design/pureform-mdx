import { createConfig } from "@pureform-mdx/oxlint-config/base";
import { ignorePatterns } from "@pureform-mdx/oxlint-config/ignores";
import { defineConfig } from "oxlint";

export default defineConfig({
    options: {
        reportUnusedDisableDirectives: "deny",
        typeAware: true,
        typeCheck: true,
    },
    extends: [createConfig()],
    ignorePatterns,
});
