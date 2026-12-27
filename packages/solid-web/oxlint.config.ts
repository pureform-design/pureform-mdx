import { createConfig } from "@pureform-mdx/oxlint-config/solid";
import { defineConfig } from "oxlint";

export default defineConfig({
    extends: [createConfig()],
});
