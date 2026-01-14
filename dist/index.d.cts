import type { ESLint } from "eslint";
import noImportAttributesPlugin = require("eslint-plugin-no-import-attributes");
import noIllegalConstructors = require("./rules/no-illegal-constructors.cts");
import noCriticallyBugged = require("./rules/no-critically-bugged.cts");
import noBugged = require("./rules/no-bugged.cts");
type CompatibleRuleType<T extends import("@typescript-eslint/utils/eslint-utils").RuleModule<any, any, any, any>> = T & {
    create(content: import("@eslint/core").RuleContext | Parameters<T["create"]>[0]): ReturnType<T["create"]> & import("eslint").Rule.RuleListener;
};
declare const pluginBase: {
    meta: {
        name: string;
        version: string;
        namespace: "ore-ui";
    };
    rules: {
        "no-illegal-constructors": CompatibleRuleType<typeof noIllegalConstructors>;
        "no-bugged": CompatibleRuleType<typeof noBugged>;
        "no-critically-bugged": CompatibleRuleType<typeof noCriticallyBugged>;
        "no-regex-unicode-properties": {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    recommended: boolean;
                };
                messages: {
                    noSupportedUnicodePropertyIdentifiers: string;
                };
            };
            create(context: import("eslint").Rule.RuleContext): {
                Literal(node: (import("estree").SimpleLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").RegExpLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").BigIntLiteral & import("eslint").Rule.NodeParentExtension)): void;
            };
        };
        "no-regex-v-flag": {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    recommended: boolean;
                };
                messages: {
                    regexVFlagUnsupported: string;
                };
            };
            create(context: import("eslint").Rule.RuleContext): {
                Literal(node: (import("estree").SimpleLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").RegExpLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").BigIntLiteral & import("eslint").Rule.NodeParentExtension)): void;
            };
        };
        "no-using-keyword": {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    recommended: boolean;
                };
                schema: {
                    type: "object";
                    additionalProperties: false;
                    properties: {
                        allow: {
                            type: "array";
                            items: {
                                type: "string";
                                enum: string[];
                            };
                            description: string;
                        };
                    };
                }[];
                defaultOptions: {
                    allow: never[];
                }[];
                messages: {
                    usingKeywordUnsupported: string;
                    awaitUsingVariableDeclarationsUnsupported: string;
                };
            };
            create(context: import("eslint").Rule.RuleContext): {
                VariableDeclaration(node: import("estree").VariableDeclaration & import("eslint").Rule.NodeParentExtension): void;
            };
        };
    };
};
declare const plugin: {
    configs: {
        recommended: {
            plugins: string[];
            rules: {
                "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."];
                "ore-ui/no-illegal-constructors": "off";
                "ore-ui/no-bugged": "off";
                "ore-ui/no-critically-bugged": "off";
                "ore-ui/no-regex-unicode-properties": "warn";
                "ore-ui/no-regex-v-flag": "error";
                "ore-ui/no-using-keyword": "error";
            };
        };
        "flat/recommended": {
            name: "ore-ui/recommended";
            plugins: {
                "ore-ui": typeof pluginBase & ESLint.Plugin;
                "no-import-attributes": typeof noImportAttributesPlugin;
            };
            rules: {
                "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."];
                "ore-ui/no-illegal-constructors": "off";
                "ore-ui/no-bugged": "off";
                "ore-ui/no-critically-bugged": "off";
                "ore-ui/no-regex-unicode-properties": "warn";
                "ore-ui/no-regex-v-flag": "error";
                "ore-ui/no-using-keyword": "error";
            };
        };
        "recommended-type-checked": {
            plugins: string[];
            rules: {
                "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."];
                "ore-ui/no-illegal-constructors": "error";
                "ore-ui/no-bugged": "warn";
                "ore-ui/no-critically-bugged": "error";
                "ore-ui/no-regex-unicode-properties": "warn";
                "ore-ui/no-regex-v-flag": "error";
                "ore-ui/no-using-keyword": "error";
            };
        };
        "flat/recommended-type-checked": {
            name: "ore-ui/recommended-type-checked";
            plugins: {
                "ore-ui": typeof pluginBase & ESLint.Plugin;
                "no-import-attributes": typeof noImportAttributesPlugin;
            };
            rules: {
                "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."];
                "ore-ui/no-illegal-constructors": "error";
                "ore-ui/no-bugged": "warn";
                "ore-ui/no-critically-bugged": "error";
                "ore-ui/no-regex-unicode-properties": "warn";
                "ore-ui/no-regex-v-flag": "error";
                "ore-ui/no-using-keyword": "error";
            };
        };
        "disable-type-checked": {
            rules: {
                "ore-ui/no-illegal-constructors": "off";
                "ore-ui/no-bugged": "off";
                "ore-ui/no-critically-bugged": "off";
            };
        };
        "flat/disable-type-checked": {
            name: "ore-ui/disable-type-checked";
            rules: {
                "ore-ui/no-illegal-constructors": "off";
                "ore-ui/no-bugged": "off";
                "ore-ui/no-critically-bugged": "off";
            };
        };
    };
    flatConfigs: {
        recommended: {
            name: "ore-ui/recommended";
            plugins: {
                "ore-ui": typeof pluginBase & ESLint.Plugin;
                "no-import-attributes": typeof noImportAttributesPlugin;
            };
            rules: {
                "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."];
                "ore-ui/no-illegal-constructors": "off";
                "ore-ui/no-bugged": "off";
                "ore-ui/no-critically-bugged": "off";
                "ore-ui/no-regex-unicode-properties": "warn";
                "ore-ui/no-regex-v-flag": "error";
                "ore-ui/no-using-keyword": "error";
            };
        };
        recommendedTypeChecked: {
            name: "ore-ui/recommended-type-checked";
            plugins: {
                "ore-ui": typeof pluginBase & ESLint.Plugin;
                "no-import-attributes": typeof noImportAttributesPlugin;
            };
            rules: {
                "no-import-attributes/no-import-attributes": ["error", "Import attributes are not supported by CoHTML (Ore UI)."];
                "ore-ui/no-illegal-constructors": "error";
                "ore-ui/no-bugged": "warn";
                "ore-ui/no-critically-bugged": "error";
                "ore-ui/no-regex-unicode-properties": "warn";
                "ore-ui/no-regex-v-flag": "error";
                "ore-ui/no-using-keyword": "error";
            };
        };
        disableTypeChecked: {
            name: "ore-ui/disable-type-checked";
            rules: {
                "ore-ui/no-illegal-constructors": "off";
                "ore-ui/no-bugged": "off";
                "ore-ui/no-critically-bugged": "off";
            };
        };
    };
    meta: {
        name: string;
        version: string;
        namespace: "ore-ui";
    };
    rules: {
        "no-illegal-constructors": CompatibleRuleType<typeof noIllegalConstructors>;
        "no-bugged": CompatibleRuleType<typeof noBugged>;
        "no-critically-bugged": CompatibleRuleType<typeof noCriticallyBugged>;
        "no-regex-unicode-properties": {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    recommended: boolean;
                };
                messages: {
                    noSupportedUnicodePropertyIdentifiers: string;
                };
            };
            create(context: import("eslint").Rule.RuleContext): {
                Literal(node: (import("estree").SimpleLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").RegExpLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").BigIntLiteral & import("eslint").Rule.NodeParentExtension)): void;
            };
        };
        "no-regex-v-flag": {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    recommended: boolean;
                };
                messages: {
                    regexVFlagUnsupported: string;
                };
            };
            create(context: import("eslint").Rule.RuleContext): {
                Literal(node: (import("estree").SimpleLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").RegExpLiteral & import("eslint").Rule.NodeParentExtension) | (import("estree").BigIntLiteral & import("eslint").Rule.NodeParentExtension)): void;
            };
        };
        "no-using-keyword": {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    recommended: boolean;
                };
                schema: {
                    type: "object";
                    additionalProperties: false;
                    properties: {
                        allow: {
                            type: "array";
                            items: {
                                type: "string";
                                enum: string[];
                            };
                            description: string;
                        };
                    };
                }[];
                defaultOptions: {
                    allow: never[];
                }[];
                messages: {
                    usingKeywordUnsupported: string;
                    awaitUsingVariableDeclarationsUnsupported: string;
                };
            };
            create(context: import("eslint").Rule.RuleContext): {
                VariableDeclaration(node: import("estree").VariableDeclaration & import("eslint").Rule.NodeParentExtension): void;
            };
        };
    };
};
export = plugin;
