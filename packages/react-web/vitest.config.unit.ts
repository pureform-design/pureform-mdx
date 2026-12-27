import unitConfig from "@pureform-mdx/vitest-config/unit";
import react from "@vitejs/plugin-react";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
    unitConfig,
    defineConfig({
        plugins: [react()],
        resolve: {
            conditions: ["browser", "import", "module", "default"],
        },
        test: {
            environment: "jsdom",
        },
    }),
);
