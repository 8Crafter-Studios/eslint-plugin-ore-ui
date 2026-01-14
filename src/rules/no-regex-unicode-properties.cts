import type { Rule } from "eslint";

export = {
    meta: {
        type: "problem",
        docs: {
            description: "Disallow regex Unicode property escapes",
            recommended: true,
        },
        messages: {
            noSupportedUnicodePropertyIdentifiers:
                "No identifiers for regex Unicode property escapes are not supported by CoHTML (Ore UI), even though property escapes themselves are.",
        },
    },
    // {
    //     "selector": "Literal[regex.pattern=/(?<!\\\\)(?:\\\\\\\\)*\\\\[pP]\\{/][regex.flags=/[uv]/]",
    //     "message": "No identifiers for regex Unicode property escapes are not supported by CoHTML (Ore UI), even though property escapes themselves are."
    // }
    create(context) {
        return {
            Literal(node) {
                if (
                    "regex" in node &&
                    node.regex?.pattern &&
                    node.regex?.flags &&
                    /[uv]/.test(node.regex.flags) &&
                    /(?<!\\)(?:\\\\)*\\[pP]\{/.test(node.regex.pattern)
                ) {
                    context.report({
                        node,
                        messageId: "noSupportedUnicodePropertyIdentifiers",
                    });
                }
            },
        };
    },
} satisfies Rule.RuleModule;
