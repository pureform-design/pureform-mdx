import { createConfig } from "@pureform-mdx/oxlint-config/react";
import { defineConfig } from "oxlint";

export default defineConfig({
    extends: [createConfig()],
});
