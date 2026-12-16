import type { VarOptions } from "@pureform/styling-web";
import { tokenVar } from "@pureform/styling-web/theme-vars";

/**
 * Formats a CSS `var(--..., fallback)` reference for a pureform token path,
 * respecting the host app's `registry.vars.tokenPrefix` (Panda, Tailwind, or CSS adapter).
 */
export function mdxTokenVar(
    path: string,
    vars: VarOptions | undefined,
    fallback: string,
): string {
    return `var(${tokenVar(path, vars)}, ${fallback})`;
}

/**
 * Adapter-agnostic CSS token references derived from the host's `PureformProvider` registry.
 *
 * Every value is a `var(--<token>, <fallback>)` string, so theme switching (light/dark,
 * runtime themes, named themes, and token overrides) updates MDX content automatically
 * without re-rendering components or depending on a specific CSS adapter.
 */
export interface MdxTokens {
    readonly primary: string;
    readonly onPrimary: string;
    readonly primaryContainer: string;
    readonly onPrimaryContainer: string;
    readonly secondary: string;
    readonly surface: string;
    readonly surfaceContainerLowest: string;
    readonly surfaceContainerLow: string;
    readonly surfaceContainer: string;
    readonly surfaceContainerHigh: string;
    readonly surfaceContainerHighest: string;
    readonly onSurface: string;
    readonly onSurfaceVariant: string;
    readonly outline: string;
    readonly outlineVariant: string;
    readonly info: string;
    readonly infoContainer: string;
    readonly onInfoContainer: string;
    readonly success: string;
    readonly successContainer: string;
    readonly onSuccessContainer: string;
    readonly warning: string;
    readonly warningContainer: string;
    readonly onWarningContainer: string;
    readonly error: string;
    readonly errorContainer: string;
    readonly onErrorContainer: string;
    readonly radiusSmall: string;
    readonly radiusMedium: string;
    readonly radiusLarge: string;
    readonly fontMono: string;
    readonly fontPlain: string;
}

/**
 * Resolves all semantic pureform CSS custom property references for MDX elements
 * from the host registry's `vars` options.
 */
export function resolveMdxTokens(vars?: VarOptions): MdxTokens {
    const t = (path: string, fallback: string) =>
        mdxTokenVar(path, vars, fallback);
    return {
        primary: t("colors.primary", "#6750a4"),
        onPrimary: t("colors.onPrimary", "#ffffff"),
        primaryContainer: t("colors.primaryContainer", "#eaddff"),
        onPrimaryContainer: t("colors.onPrimaryContainer", "#21005d"),
        secondary: t("colors.secondary", "#625b71"),
        surface: t("colors.surface", "#fef7ff"),
        surfaceContainerLowest: t("colors.surfaceContainerLowest", "#ffffff"),
        surfaceContainerLow: t("colors.surfaceContainerLow", "#f7f2fa"),
        surfaceContainer: t("colors.surfaceContainer", "#f3edf7"),
        surfaceContainerHigh: t("colors.surfaceContainerHigh", "#ece6f0"),
        surfaceContainerHighest: t("colors.surfaceContainerHighest", "#e6e0e9"),
        onSurface: t("colors.onSurface", "#1d1b20"),
        onSurfaceVariant: t("colors.onSurfaceVariant", "#49454f"),
        outline: t("colors.outline", "#79747e"),
        outlineVariant: t("colors.outlineVariant", "#cac4d0"),
        info: t("colors.info", "#0061a4"),
        infoContainer: t("colors.infoContainer", "#d1e4ff"),
        onInfoContainer: t("colors.onInfoContainer", "#001d36"),
        success: t("colors.success", "#146c2e"),
        successContainer: t("colors.successContainer", "#c4eed0"),
        onSuccessContainer: t("colors.onSuccessContainer", "#072711"),
        warning: t("colors.warning", "#7c5800"),
        warningContainer: t("colors.warningContainer", "#ffdea6"),
        onWarningContainer: t("colors.onWarningContainer", "#271900"),
        error: t("colors.error", "#b3261e"),
        errorContainer: t("colors.errorContainer", "#f9dedc"),
        onErrorContainer: t("colors.onErrorContainer", "#410e0b"),
        radiusSmall: t("radii.small", "8px"),
        radiusMedium: t("radii.medium", "12px"),
        radiusLarge: t("radii.large", "16px"),
        fontMono: t(
            "fonts.mono",
            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        ),
        fontPlain: t("fonts.plain", "system-ui, sans-serif"),
    };
}
