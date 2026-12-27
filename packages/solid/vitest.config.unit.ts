import unitConfig from "@pureform-mdx/vitest-config/unit";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
    unitConfig,
    defineConfig({
        test: {
            environment: "node",
        },
    }),
);
