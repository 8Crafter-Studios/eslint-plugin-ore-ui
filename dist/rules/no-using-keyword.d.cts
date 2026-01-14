import type { Rule } from "eslint";
declare const _default: {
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
    create(context: Rule.RuleContext): {
        VariableDeclaration(node: import("estree").VariableDeclaration & Rule.NodeParentExtension): void;
    };
};
export = _default;
