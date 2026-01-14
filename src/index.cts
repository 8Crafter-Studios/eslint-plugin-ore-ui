import type { ESLint } from "eslint";
import _package = require("../package.json");
import noImportAttributesPlugin = require("eslint-plugin-no-import-attributes");
import noIllegalConstructors = require("./rules/no-illegal-constructors.cts");
import noCriticallyBugged = require("./rules/no-critically-bugged.cts");
import noRegexUnicodeProperties = require("./rules/no-regex-unicode-properties.cts");
import noRegexVFlag = require("./rules/no-regex-v-flag.cts");
import noUsingKeyword = require("./rules/no-using-keyword.cts");
import noBugged = require("./rules/no-bugged.cts");

type CompatibleRuleType<T extends import("@typescript-eslint/utils/eslint-utils").RuleModule<any, any, any, any>> = T & {
    create(content: import("@eslint/core").RuleContext | Parameters<T["create"]>[0]): ReturnType<T["create"]> & import("eslint").Rule.RuleListener;
};

const rules = {
    "no-illegal-constructors": noIllegalConstructors as CompatibleRuleType<typeof noIllegalConstructors>,
    "no-bugged": noBugged as CompatibleRuleType<typeof noBugged>,
    "no-critically-bugged": noCriticallyBugged as CompatibleRuleType<typeof noCriticallyBugged>,
    "no-regex-unicode-properties": noRegexUnicodeProperties,
    "no-regex-v-flag": noRegexVFlag,
    "no-using-keyword": noUsingKeyword,
} satisfies ESLint.Plugin["rules"];

const pluginBase = {
    meta: {
        name: _package.name,
        version: _package.version,
        namespace: "ore-ui" as const,
    },
    rules,
} satisfies ESLint.Plugin;

const pluginConfigs = {
    recommended: {
        plugins: ["no-import-attributes", "ore-ui"],
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."] as const,
            "ore-ui/no-illegal-constructors": "off",
            "ore-ui/no-bugged": "off",
            "ore-ui/no-critically-bugged": "off",
            "ore-ui/no-regex-unicode-properties": "warn",
            "ore-ui/no-regex-v-flag": "error",
            "ore-ui/no-using-keyword": "error",
        },
    },
    "flat/recommended": {
        name: "ore-ui/recommended" as const,
        plugins: {
            "ore-ui": pluginBase as typeof pluginBase & ESLint.Plugin,
            "no-import-attributes": noImportAttributesPlugin,
        },
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."] as const,
            "ore-ui/no-illegal-constructors": "off",
            "ore-ui/no-bugged": "off",
            "ore-ui/no-critically-bugged": "off",
            "ore-ui/no-regex-unicode-properties": "warn",
            "ore-ui/no-regex-v-flag": "error",
            "ore-ui/no-using-keyword": "error",
        },
    },
    "recommended-type-checked": {
        plugins: ["no-import-attributes", "ore-ui"],
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."] as const,
            "ore-ui/no-illegal-constructors": "error",
            "ore-ui/no-bugged": "warn",
            "ore-ui/no-critically-bugged": "error",
            "ore-ui/no-regex-unicode-properties": "warn",
            "ore-ui/no-regex-v-flag": "error",
            "ore-ui/no-using-keyword": "error",
        },
    },
    "flat/recommended-type-checked": {
        name: "ore-ui/recommended-type-checked" as const,
        plugins: {
            "ore-ui": pluginBase as typeof pluginBase & ESLint.Plugin,
            "no-import-attributes": noImportAttributesPlugin,
        },
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."] as const,
            "ore-ui/no-illegal-constructors": "error",
            "ore-ui/no-bugged": "warn",
            "ore-ui/no-critically-bugged": "error",
            "ore-ui/no-regex-unicode-properties": "warn",
            "ore-ui/no-regex-v-flag": "error",
            "ore-ui/no-using-keyword": "error",
        },
    },
    "disable-type-checked": {
        rules: {
            "ore-ui/no-illegal-constructors": "off",
            "ore-ui/no-bugged": "off",
            "ore-ui/no-critically-bugged": "off",
        },
    },
    "flat/disable-type-checked": {
        name: "ore-ui/disable-type-checked" as const,
        rules: {
            "ore-ui/no-illegal-constructors": "off",
            "ore-ui/no-bugged": "off",
            "ore-ui/no-critically-bugged": "off",
        },
    },
} satisfies NonNullable<ESLint.Plugin["configs"]>;

const extractedFlatConfigs = Object.fromEntries(
    Object.entries(pluginConfigs)
        .filter(([name]) => name.startsWith("flat/"))
        .map(([name, config]) => [name.slice(5), config])
) as {
    [config in Extract<keyof typeof pluginConfigs, `flat/${string}`> as config extends `flat/${infer name}` ? name : never]: (typeof pluginConfigs)[config];
};

type CamelCase<T extends string> = T extends `${infer Head}-${infer Tail}` ? `${Head}${Capitalize<CamelCase<Tail>>}` : T;

function camelCase<T extends string>(input: T): CamelCase<T> {
    return input
        .split("-")
        .map((segment, index) => (index === 0 ? segment : segment.charAt(0).toUpperCase() + segment.slice(1)))
        .join("") as CamelCase<T>;
}

const flatConfigs = Object.fromEntries(Object.entries(extractedFlatConfigs).map(([name, config]) => [camelCase(name), config])) as unknown as {
    [config in keyof typeof extractedFlatConfigs as CamelCase<config>]: (typeof extractedFlatConfigs)[config];
};

const plugin = {
    ...pluginBase,
    configs: pluginConfigs,
    flatConfigs,
    // flatConfigs: flatConfigs as { [config in keyof typeof flatConfigs]: ConfigObject<(typeof flatConfigs)[config]["rules"]> },
} satisfies ESLint.Plugin & Record<"flatConfigs", any>;

Object.values(extractedFlatConfigs).forEach((config) => {
    if (!("plugins" in config) || !config.plugins || !("ore-ui" in config.plugins)) return;
    config.plugins["ore-ui"] = plugin;
});

export = plugin;
