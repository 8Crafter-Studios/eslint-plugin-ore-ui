"use strict";
module.exports = {
    meta: {
        type: "problem",
        docs: {
            description: "Disallow the `using` keyword",
            recommended: true,
        },
        schema: [
            {
                type: "object",
                additionalProperties: false,
                properties: {
                    allow: {
                        type: "array",
                        items: { type: "string", enum: ["using", "await using"] },
                        description: "Types of using variable declarations that can be allowed. Should be one of `using` or `await using`. Defaults to an empty array.",
                    },
                },
            },
        ],
        defaultOptions: [
            {
                allow: [],
            },
        ],
        messages: {
            usingKeywordUnsupported: "The `using` keyword is not supported by CoHTML (Ore UI).",
            awaitUsingVariableDeclarationsUnsupported: "`await using` variable declarations are not supported by CoHTML (Ore UI).",
        },
    },
    create(context) {
        const allowUsing = context.options[0]?.allow?.includes("using") ?? false;
        const allowAwaitUsing = context.options[0]?.allow?.includes("await using") ?? false;
        return {
            VariableDeclaration(node) {
                if (node.kind === "using") {
                    if (allowUsing)
                        return;
                    context.report({
                        node,
                        messageId: "usingKeywordUnsupported",
                    });
                }
                else if (node.kind === "await using") {
                    if (allowAwaitUsing)
                        return;
                    context.report({
                        node,
                        messageId: "awaitUsingVariableDeclarationsUnsupported",
                    });
                }
            },
        };
    },
};
//# sourceMappingURL=no-using-keyword.cjs.map