import { createConfig } from "@pureform-mdx/oxlint-config/base";
import { defineConfig } from "oxlint";

export default defineConfig({
    extends: [createConfig()],
});
