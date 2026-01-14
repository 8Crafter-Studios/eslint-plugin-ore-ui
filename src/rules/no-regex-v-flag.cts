import type { Rule } from "eslint";

export = {
    meta: {
        type: "problem",
        docs: {
            description: "Disallow the `v` regex flag",
            recommended: true,
        },
        messages: {
            regexVFlagUnsupported: "The `v` regex flag is not supported by CoHTML (Ore UI).",
        },
    },
    create(context) {
        return {
            Literal(node) {
                if ("regex" in node && node.regex?.flags?.includes("v")) {
                    context.report({
                        node,
                        messageId: "regexVFlagUnsupported",
                    });
                }
            },
        };
    },
} satisfies Rule.RuleModule;
