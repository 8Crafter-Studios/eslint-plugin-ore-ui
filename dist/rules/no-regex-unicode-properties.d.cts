import type { Rule } from "eslint";
declare const _default: {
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
    create(context: Rule.RuleContext): {
        Literal(node: (import("estree").SimpleLiteral & Rule.NodeParentExtension) | (import("estree").RegExpLiteral & Rule.NodeParentExtension) | (import("estree").BigIntLiteral & Rule.NodeParentExtension)): void;
    };
};
export = _default;
