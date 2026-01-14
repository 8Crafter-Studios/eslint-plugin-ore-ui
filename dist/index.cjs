"use strict";
const _package = require("../package.json");
const noImportAttributesPlugin = require("eslint-plugin-no-import-attributes");
const noIllegalConstructors = require("./rules/no-illegal-constructors.cjs");
const noCriticallyBugged = require("./rules/no-critically-bugged.cjs");
const noRegexUnicodeProperties = require("./rules/no-regex-unicode-properties.cjs");
const noRegexVFlag = require("./rules/no-regex-v-flag.cjs");
const noUsingKeyword = require("./rules/no-using-keyword.cjs");
const noBugged = require("./rules/no-bugged.cjs");
const rules = {
    "no-illegal-constructors": noIllegalConstructors,
    "no-bugged": noBugged,
    "no-critically-bugged": noCriticallyBugged,
    "no-regex-unicode-properties": noRegexUnicodeProperties,
    "no-regex-v-flag": noRegexVFlag,
    "no-using-keyword": noUsingKeyword,
};
const pluginBase = {
    meta: {
        name: _package.name,
        version: _package.version,
        namespace: "ore-ui",
    },
    rules,
};
const pluginConfigs = {
    recommended: {
        plugins: ["no-import-attributes", "ore-ui"],
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."],
            "ore-ui/no-illegal-constructors": "off",
            "ore-ui/no-bugged": "off",
            "ore-ui/no-critically-bugged": "off",
            "ore-ui/no-regex-unicode-properties": "warn",
            "ore-ui/no-regex-v-flag": "error",
            "ore-ui/no-using-keyword": "error",
        },
    },
    "flat/recommended": {
        name: "ore-ui/recommended",
        plugins: {
            "ore-ui": pluginBase,
            "no-import-attributes": noImportAttributesPlugin,
        },
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."],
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
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."],
            "ore-ui/no-illegal-constructors": "error",
            "ore-ui/no-bugged": "warn",
            "ore-ui/no-critically-bugged": "error",
            "ore-ui/no-regex-unicode-properties": "warn",
            "ore-ui/no-regex-v-flag": "error",
            "ore-ui/no-using-keyword": "error",
        },
    },
    "flat/recommended-type-checked": {
        name: "ore-ui/recommended-type-checked",
        plugins: {
            "ore-ui": pluginBase,
            "no-import-attributes": noImportAttributesPlugin,
        },
        rules: {
            "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."],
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
        name: "ore-ui/disable-type-checked",
        rules: {
            "ore-ui/no-illegal-constructors": "off",
            "ore-ui/no-bugged": "off",
            "ore-ui/no-critically-bugged": "off",
        },
    },
};
const extractedFlatConfigs = Object.fromEntries(Object.entries(pluginConfigs)
    .filter(([name]) => name.startsWith("flat/"))
    .map(([name, config]) => [name.slice(5), config]));
function camelCase(input) {
    return input
        .split("-")
        .map((segment, index) => (index === 0 ? segment : segment.charAt(0).toUpperCase() + segment.slice(1)))
        .join("");
}
const flatConfigs = Object.fromEntries(Object.entries(extractedFlatConfigs).map(([name, config]) => [camelCase(name), config]));
const plugin = {
    ...pluginBase,
    configs: pluginConfigs,
    flatConfigs,
    // flatConfigs: flatConfigs as { [config in keyof typeof flatConfigs]: ConfigObject<(typeof flatConfigs)[config]["rules"]> },
};
Object.values(extractedFlatConfigs).forEach((config) => {
    if (!("plugins" in config) || !config.plugins || !("ore-ui" in config.plugins))
        return;
    config.plugins["ore-ui"] = plugin;
});
module.exports = plugin;
//# sourceMappingURL=index.cjs.map