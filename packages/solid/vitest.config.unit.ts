import unitConfig from "@pureform-mdx/vitest-config/unit";
import solid from "@solidjs/vite-plugin";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
    unitConfig,
    defineConfig({
        plugins: [solid()],
        resolve: {
            conditions: ["solid", "browser", "import", "module", "default"],
        },
        test: {
            environment: "jsdom",
            server: {
                deps: {
                    inline: [/@pureform\/solid/],
                },
            },
        },
    }),
);
