import { materialColor, materialTypescale } from "@pureform/material";
import { pureform } from "@pureform/preset";

export default pureform({
    typography: materialTypescale({
        fonts: {
            mono: {
                families: [
                    "JetBrains Mono",
                    "ui-monospace",
                    "SFMono-Regular",
                    "Menlo",
                    "Consolas",
                ],
                generic: "monospace",
            },
        },
    }),
    themes: {
        teal: { color: materialColor({ seed: "#006A60" }) },
        amber: { color: materialColor({ seed: "#8B5000" }) },
    },
});
