"use strict";
module.exports = {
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
};
//# sourceMappingURL=no-regex-v-flag.cjs.map