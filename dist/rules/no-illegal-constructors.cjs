/**
 * This is based on the `no-deprecated` rule from `@typescript-eslint/eslint-plugin`.
 *
 * Original File Source: https://github.com/typescript-eslint/typescript-eslint/blob/c4d5a56925e588d0e84e18f6f2d7756d0248d3be/packages/eslint-plugin/src/rules/no-deprecated.ts
 *
 * Copyright (c) 2019 typescript-eslint and other contributors
 * Licensed under the MIT License.
 *
 * Modifications by 8Crafter (2026)
 */
"LICENSE";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const utils_1 = require("@typescript-eslint/utils");
const tsutils = require("ts-api-utils");
const typescript_1 = __importDefault(require("typescript"));
const type_utils_1 = require("@typescript-eslint/type-utils");
const eslint_utils_1 = require("@typescript-eslint/utils/eslint-utils");
const createRule = utils_1.ESLintUtils.RuleCreator((name) => name /* `https://typescript-eslint.io/rules/${name}` */);
const builtInIllegalConstructorMessages = [
    {
        message: {
            regex: "^(?:\\{[^\\}]*\\} )?Throws an [`\"']Illegal constructor[`\"'] error as this is only constructable by the engine itself\\.",
            flags: "",
        },
        tagName: "throws",
        reason: "This is only constructable by the engine itself.",
    },
    {
        message: {
            regex: "^(?:\\{[^\\}]*\\} )?\\(BROWSER ONLY\\) Throws an [`\"']Illegal constructor[`\"'] error as this is only constructable by the engine itself\\.",
            flags: "",
        },
        tagName: "throws",
        reason: "In the browser, this is only constructable by the engine itself.",
    },
];
function getReportedNodeName(node) {
    if (node.type === utils_1.AST_NODE_TYPES.Super) {
        return "super";
    }
    if (node.type === utils_1.AST_NODE_TYPES.PrivateIdentifier) {
        return `#${node.name}`;
    }
    return node.name;
}
module.exports = createRule({
    name: "no-illegal-constructors",
    meta: {
        type: "problem",
        docs: {
            description: "Disallow using constructing constructors marked as being an illegal constructor",
            // recommended: true,
            // requiresTypeChecking: true,
        },
        messages: {
            illegalConstructor: `\`{{name}}\` is an illegal constructor`,
            illegalConstructorWithReason: `\`{{name}}\` is an illegal constructor. {{reason}}`,
            illegalConstructorReasonOverride: `{{reason}}`,
        },
        schema: [
            {
                type: "object",
                additionalProperties: false,
                properties: {
                    allow: {
                        ...type_utils_1.typeOrValueSpecifiersSchema,
                        description: "Type specifiers that can be allowed.",
                    },
                    ignoreBuiltInIllegalConstructorMessages: {
                        type: "boolean",
                        description: "Whether to ignore the built-in illegal constructor messages.",
                    },
                    additionalIllegalConstructorMessages: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                message: {
                                    oneOf: [
                                        { type: "string" },
                                        { type: "object", required: ["regex"], properties: { regex: { type: "string" }, flags: { type: "string" } } },
                                    ],
                                    description: "The message to filter JSDoc comments by, only matching JSDoc comments will cause a violation. If not provided, any JSDoc tag of the specified name will cause a violation.",
                                },
                                tagName: {
                                    oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                                    description: "The JSDoc tag name or a list of JSDoc tag names to filter by, should not be prefixed with '@'. ex. 'throws'",
                                },
                                reason: {
                                    type: "string",
                                    description: "The reason for the violation, this is what will be reported. ex. If the reason is 'This is only constructable by the engine itself.', the message will be '`{{name}}` is an illegal constructor. This is only constructable by the engine itself.'",
                                },
                                reasonOverride: {
                                    type: "string",
                                    description: "The error message to report. This will take precedence over `reason`. Unlike reason, this does not prepend '`{{name}}` is an illegal constructor.' to the reason. ex. If the reason override is 'This is only constructable by the engine itself.', the message will be 'This is only constructable by the engine itself.'",
                                },
                            },
                            required: ["tagName"],
                            additionalProperties: false,
                            description: "An additional illegal constructor message to check for.",
                        },
                        description: "Additional illegal constructor messages to check for.",
                    },
                },
            },
        ],
        defaultOptions: [
            {
                allow: [],
                ignoreBuiltInIllegalConstructorMessages: false,
                additionalIllegalConstructorMessages: [],
            },
        ],
    },
    defaultOptions: [
        {
            allow: [],
            ignoreBuiltInIllegalConstructorMessages: false,
            additionalIllegalConstructorMessages: [],
        },
    ],
    create(context) {
        const { jsDocParsingMode } = context.parserOptions;
        const allow = context.options[0]?.allow;
        const illegalConstructorMessages = (context.options[0]?.additionalIllegalConstructorMessages ?? [])
            .concat((context.options[0]?.ignoreBuiltInIllegalConstructorMessages ?? false) ? [] : builtInIllegalConstructorMessages)
            .map((message) => ({
            ...message,
            message: message.message ?
                typeof message.message === "string" ?
                    message.message
                    : new RegExp(message.message.regex, message.message.flags)
                : undefined,
        }));
        if (!illegalConstructorMessages.length)
            return {};
        if (jsDocParsingMode === "none" || jsDocParsingMode === "type-info") {
            throw new Error(`Cannot be used with jsDocParsingMode: '${jsDocParsingMode}'.`);
        }
        const services = (0, eslint_utils_1.getParserServices)(context);
        const checker = services.program.getTypeChecker();
        // Deprecated jsdoc tags can be added on some symbol alias, e.g.
        //
        // export { /** @deprecated */ foo }
        //
        // When we import foo, its symbol is an alias of the exported foo (the one
        // with the deprecated tag), which is itself an alias of the original foo.
        // Therefore, we carefully go through the chain of aliases and check each
        // immediate alias for deprecated tags
        function searchForIllegalConstructorInAliasesChain(symbol, checkDeprecationsOfAliasedSymbol) {
            if (!symbol || !tsutils.isSymbolFlagSet(symbol, typescript_1.default.SymbolFlags.Alias)) {
                return checkDeprecationsOfAliasedSymbol ? getJsDocIllegalConstructor(symbol) : undefined;
            }
            const targetSymbol = checker.getAliasedSymbol(symbol);
            while (tsutils.isSymbolFlagSet(symbol, typescript_1.default.SymbolFlags.Alias)) {
                const reason = getJsDocIllegalConstructor(symbol);
                if (reason != null) {
                    return reason;
                }
                const immediateAliasedSymbol = symbol.getDeclarations() && checker.getImmediateAliasedSymbol(symbol);
                if (!immediateAliasedSymbol) {
                    break;
                }
                symbol = immediateAliasedSymbol;
                if (checkDeprecationsOfAliasedSymbol && symbol === targetSymbol) {
                    return getJsDocIllegalConstructor(symbol);
                }
            }
            return undefined;
        }
        function isDeclaration(node) {
            const { parent } = node;
            switch (parent.type) {
                case utils_1.AST_NODE_TYPES.ArrayPattern:
                    return parent.elements.includes(node);
                case utils_1.AST_NODE_TYPES.ClassExpression:
                case utils_1.AST_NODE_TYPES.ClassDeclaration:
                case utils_1.AST_NODE_TYPES.VariableDeclarator:
                case utils_1.AST_NODE_TYPES.TSEnumMember:
                    return parent.id === node;
                case utils_1.AST_NODE_TYPES.MethodDefinition:
                case utils_1.AST_NODE_TYPES.PropertyDefinition:
                case utils_1.AST_NODE_TYPES.AccessorProperty:
                    return parent.key === node;
                case utils_1.AST_NODE_TYPES.Property:
                    // foo in "const { foo } = bar" will be processed twice, as parent.key
                    // and parent.value. The second is treated as a declaration.
                    if (parent.shorthand && parent.value === node) {
                        return parent.parent.type === utils_1.AST_NODE_TYPES.ObjectPattern;
                    }
                    if (parent.value === node) {
                        return false;
                    }
                    return parent.parent.type === utils_1.AST_NODE_TYPES.ObjectExpression;
                case utils_1.AST_NODE_TYPES.AssignmentPattern:
                    // foo in "const { foo = "" } = bar" will be processed twice, as parent.parent.key
                    // and parent.left. The second is treated as a declaration.
                    return parent.left === node;
                case utils_1.AST_NODE_TYPES.ArrowFunctionExpression:
                case utils_1.AST_NODE_TYPES.FunctionDeclaration:
                case utils_1.AST_NODE_TYPES.FunctionExpression:
                case utils_1.AST_NODE_TYPES.TSDeclareFunction:
                case utils_1.AST_NODE_TYPES.TSEmptyBodyFunctionExpression:
                case utils_1.AST_NODE_TYPES.TSEnumDeclaration:
                case utils_1.AST_NODE_TYPES.TSInterfaceDeclaration:
                case utils_1.AST_NODE_TYPES.TSMethodSignature:
                case utils_1.AST_NODE_TYPES.TSModuleDeclaration:
                case utils_1.AST_NODE_TYPES.TSParameterProperty:
                case utils_1.AST_NODE_TYPES.TSPropertySignature:
                case utils_1.AST_NODE_TYPES.TSTypeAliasDeclaration:
                case utils_1.AST_NODE_TYPES.TSTypeParameter:
                    return true;
                // treat `export import Bar = Foo;` (and `import Foo = require('...')`) as declarations
                case utils_1.AST_NODE_TYPES.TSImportEqualsDeclaration:
                    return parent.id === node;
                default:
                    return false;
            }
        }
        function isInsideImport(node) {
            let current = node;
            while (true) {
                switch (current.type) {
                    case utils_1.AST_NODE_TYPES.ImportDeclaration:
                        return true;
                    case utils_1.AST_NODE_TYPES.ArrowFunctionExpression:
                    case utils_1.AST_NODE_TYPES.ExportAllDeclaration:
                    case utils_1.AST_NODE_TYPES.ExportNamedDeclaration:
                    case utils_1.AST_NODE_TYPES.BlockStatement:
                    case utils_1.AST_NODE_TYPES.ClassDeclaration:
                    case utils_1.AST_NODE_TYPES.TSInterfaceDeclaration:
                    case utils_1.AST_NODE_TYPES.FunctionDeclaration:
                    case utils_1.AST_NODE_TYPES.FunctionExpression:
                    case utils_1.AST_NODE_TYPES.Program:
                    case utils_1.AST_NODE_TYPES.TSUnionType:
                    case utils_1.AST_NODE_TYPES.VariableDeclarator:
                        return false;
                    default:
                        current = current.parent;
                }
            }
        }
        function getJsDocIllegalConstructor(symbol) {
            let jsDocTags;
            try {
                jsDocTags = symbol?.getJsDocTags(checker);
            }
            catch {
                // workaround for https://github.com/microsoft/TypeScript/issues/60024
                return undefined;
            }
            let tag;
            let messageRule;
            jsDocTagLoop: for (const jsDocTag of jsDocTags ?? []) {
                let displayPartsString;
                for (const currentRule of illegalConstructorMessages) {
                    if (!(currentRule.tagName instanceof Array ? currentRule.tagName.includes(jsDocTag.name) : currentRule.tagName === jsDocTag.name))
                        continue;
                    if (!currentRule.message) {
                        tag = jsDocTag;
                        messageRule = currentRule;
                        break jsDocTagLoop;
                    }
                    if (typeof currentRule.message === "string") {
                        if (!jsDocTag.text || currentRule.message !== (displayPartsString ?? (displayPartsString = typescript_1.default.displayPartsToString(jsDocTag.text))))
                            continue;
                        tag = jsDocTag;
                        messageRule = currentRule;
                        break jsDocTagLoop;
                    }
                    if (currentRule.message && currentRule.message.test(displayPartsString ?? (displayPartsString = typescript_1.default.displayPartsToString(jsDocTag.text)))) {
                        tag = jsDocTag;
                        messageRule = currentRule;
                        break jsDocTagLoop;
                    }
                }
            }
            if (!tag || !messageRule) {
                return undefined;
            }
            if (messageRule.reasonOverride)
                return { override: messageRule.reasonOverride };
            if (messageRule.reason)
                return messageRule.reason;
            return undefined;
        }
        function isNodeCalleeOfParent(node) {
            switch (node.parent?.type) {
                case utils_1.AST_NODE_TYPES.NewExpression:
                case utils_1.AST_NODE_TYPES.CallExpression:
                    return node.parent.callee === node;
                case utils_1.AST_NODE_TYPES.TaggedTemplateExpression:
                    return node.parent.tag === node;
                case utils_1.AST_NODE_TYPES.JSXOpeningElement:
                    return node.parent.name === node;
                default:
                    return false;
            }
        }
        function getCallLikeNode(node) {
            let callee = node;
            while (callee.parent?.type === utils_1.AST_NODE_TYPES.MemberExpression && callee.parent.property === callee) {
                callee = callee.parent;
            }
            return isNodeCalleeOfParent(callee) ? callee : undefined;
        }
        function getCallLikeIllegalConstructor(node) {
            const tsNode = services.esTreeNodeToTSNodeMap.get(node.parent);
            // If the node is a direct function call, we look for its signature.
            const signature = (0, eslint_utils_1.nullThrows)(checker.getResolvedSignature(tsNode), "Expected call like node to have signature");
            const symbol = services.getSymbolAtLocation(node);
            const aliasedSymbol = symbol != null && tsutils.isSymbolFlagSet(symbol, typescript_1.default.SymbolFlags.Alias) ? checker.getAliasedSymbol(symbol) : symbol;
            const symbolDeclarationKind = aliasedSymbol?.declarations?.[0]?.kind;
            // Properties with function-like types have "deprecated" jsdoc
            // on their symbols, not on their signatures:
            //
            // interface Props {
            //   /** @deprecated */
            //   property: () => 'foo'
            //   ^symbol^  ^signature^
            // }
            if (symbolDeclarationKind !== typescript_1.default.SyntaxKind.MethodDeclaration &&
                symbolDeclarationKind !== typescript_1.default.SyntaxKind.FunctionDeclaration &&
                symbolDeclarationKind !== typescript_1.default.SyntaxKind.MethodSignature) {
                return (searchForIllegalConstructorInAliasesChain(symbol, true) ??
                    getJsDocIllegalConstructor(signature) ??
                    getJsDocIllegalConstructor(aliasedSymbol));
            }
            return (searchForIllegalConstructorInAliasesChain(symbol, 
            // Here we're working with a function declaration or method.
            // Both can have 1 or more overloads, each overload creates one
            // ts.Declaration which is placed in symbol.declarations.
            //
            // Imagine the following code:
            //
            // function foo(): void
            // /** @deprecated Some Reason */
            // function foo(arg: string): void
            // function foo(arg?: string): void {}
            //
            // foo()    // <- foo is our symbol
            //
            // If we call getJsDocDeprecation(checker.getAliasedSymbol(symbol)),
            // we get 'Some Reason', but after all, we are calling foo with
            // a signature that is not deprecated!
            // It works this way because symbol.getJsDocTags returns tags from
            // all symbol declarations combined into one array. And AFAIK there is
            // no publicly exported TS function that can tell us if a particular
            // declaration is deprecated or not.
            //
            // So, in case of function and method declarations, we don't check original
            // aliased symbol, but rely on the getJsDocDeprecation(signature) call below.
            false) ?? getJsDocIllegalConstructor(signature));
        }
        function getJSXAttributeIllegalConstructor(openingElement, propertyName) {
            const tsNode = services.esTreeNodeToTSNodeMap.get(openingElement.name);
            const contextualType = (0, eslint_utils_1.nullThrows)(checker.getContextualType(tsNode), "Expected JSX opening element name to have contextualType");
            const symbol = contextualType.getProperty(propertyName);
            return getJsDocIllegalConstructor(symbol);
        }
        function getIllegalConstructorReason(node) {
            const callLikeNode = getCallLikeNode(node);
            if (callLikeNode) {
                return getCallLikeIllegalConstructor(callLikeNode);
            }
            if (node.parent.type === utils_1.AST_NODE_TYPES.JSXAttribute && node.type !== utils_1.AST_NODE_TYPES.Super) {
                return getJSXAttributeIllegalConstructor(node.parent.parent, node.name);
            }
            if (node.parent.type === utils_1.AST_NODE_TYPES.Property && node.type !== utils_1.AST_NODE_TYPES.Super) {
                const property = services.getTypeAtLocation(node.parent.parent).getProperty(node.name);
                const propertySymbol = services.getSymbolAtLocation(node);
                const valueSymbol = checker.getShorthandAssignmentValueSymbol(propertySymbol?.valueDeclaration);
                return (searchForIllegalConstructorInAliasesChain(propertySymbol, true) ??
                    getJsDocIllegalConstructor(property) ??
                    getJsDocIllegalConstructor(propertySymbol) ??
                    getJsDocIllegalConstructor(valueSymbol));
            }
            return searchForIllegalConstructorInAliasesChain(services.getSymbolAtLocation(node), true);
        }
        function checkIdentifier(node) {
            if (isDeclaration(node) || isInsideImport(node)) {
                return;
            }
            const reason = getIllegalConstructorReason(node);
            if (reason == null) {
                return;
            }
            const type = services.getTypeAtLocation(node);
            if ((0, type_utils_1.typeMatchesSomeSpecifier)(type, allow, services.program) || (0, type_utils_1.valueMatchesSomeSpecifier)(node, allow, services.program, type)) {
                return;
            }
            const name = getReportedNodeName(node);
            context.report({
                ...(reason ?
                    typeof reason === "object" ?
                        {
                            messageId: "illegalConstructorReasonOverride",
                            data: { name, reason: reason.override },
                        }
                        : {
                            messageId: "illegalConstructorWithReason",
                            data: { name, reason },
                        }
                    : {
                        messageId: "illegalConstructor",
                        data: { name },
                    }),
                node,
            });
        }
        function checkMemberExpression(node) {
            if (!node.computed) {
                return;
            }
            const propertyType = services.getTypeAtLocation(node.property);
            if (propertyType.isLiteral()) {
                const objectType = services.getTypeAtLocation(node.object);
                const propertyName = propertyType.isStringLiteral() ? propertyType.value : String(propertyType.value);
                const property = objectType.getProperty(propertyName);
                const reason = getJsDocIllegalConstructor(property);
                if (reason == null) {
                    return;
                }
                if ((0, type_utils_1.typeMatchesSomeSpecifier)(objectType, allow, services.program)) {
                    return;
                }
                context.report({
                    ...(reason ?
                        typeof reason === "object" ?
                            {
                                messageId: "illegalConstructorReasonOverride",
                                data: { name: propertyName, reason: reason.override },
                            }
                            : {
                                messageId: "illegalConstructorWithReason",
                                data: { name: propertyName, reason },
                            }
                        : {
                            messageId: "illegalConstructor",
                            data: { name: propertyName },
                        }),
                    node: node.property,
                });
            }
        }
        return {
            Identifier(node) {
                const { parent } = node;
                if (parent.type === utils_1.AST_NODE_TYPES.ExportNamedDeclaration || parent.type === utils_1.AST_NODE_TYPES.ExportAllDeclaration) {
                    return;
                }
                // Computed identifier expressions are handled by checkMemberExpression
                if (parent.type === utils_1.AST_NODE_TYPES.MemberExpression && parent.computed && parent.property === node) {
                    return;
                }
                if (parent.type === utils_1.AST_NODE_TYPES.ExportSpecifier) {
                    // only deal with the alias (exported) side, not the local binding
                    if (parent.exported !== node) {
                        return;
                    }
                    const symbol = services.getSymbolAtLocation(node);
                    const aliasDeprecation = getJsDocIllegalConstructor(symbol);
                    if (aliasDeprecation != null) {
                        return;
                    }
                }
                // TODO: Add a way to customize what expression types are flagged per illegal constructor message type.
                if (![utils_1.AST_NODE_TYPES.NewExpression].includes(utils_1.AST_NODE_TYPES.MemberExpression === parent.type ? parent.parent.type : parent.type))
                    return;
                if (utils_1.AST_NODE_TYPES.MemberExpression === parent.type &&
                    (parent.property.range[0] !== node.range[0] || parent.property.range[1] !== node.range[1]))
                    return;
                // whether it's a plain identifier or the exported alias
                checkIdentifier(node);
            },
            JSXIdentifier(node) {
                if (node.parent.type !== utils_1.AST_NODE_TYPES.JSXClosingElement) {
                    if (![utils_1.AST_NODE_TYPES.JSXOpeningElement].includes(utils_1.AST_NODE_TYPES.JSXMemberExpression === node.parent.type ? node.parent.parent.type : node.parent.type))
                        return;
                    if (utils_1.AST_NODE_TYPES.JSXMemberExpression === node.parent.type &&
                        (node.parent.property.range[0] !== node.range[0] || node.parent.property.range[1] !== node.range[1]))
                        return;
                    checkIdentifier(node);
                }
            },
            MemberExpression(node) {
                // TODO: Add a way to customize what expression types are flagged per illegal constructor message type.
                if (![utils_1.AST_NODE_TYPES.NewExpression].includes(node.parent.type))
                    return;
                checkMemberExpression(node);
            },
            PrivateIdentifier(node) {
                // TODO: Add a way to customize what expression types are flagged per illegal constructor message type.
                if (![utils_1.AST_NODE_TYPES.NewExpression].includes(utils_1.AST_NODE_TYPES.MemberExpression === node.parent.type ? node.parent.parent.type : node.parent.type))
                    return;
                if (utils_1.AST_NODE_TYPES.MemberExpression === node.parent.type &&
                    (node.parent.property.range[0] !== node.range[0] || node.parent.property.range[1] !== node.range[1]))
                    return;
                checkIdentifier(node);
            },
            Super(node) {
                // TODO: Add a way to customize what expression types are flagged per illegal constructor message type.
                if (![utils_1.AST_NODE_TYPES.CallExpression].includes(utils_1.AST_NODE_TYPES.MemberExpression === node.parent.type ? node.parent.parent.type : node.parent.type))
                    return;
                if (utils_1.AST_NODE_TYPES.MemberExpression === node.parent.type &&
                    (node.parent.property.range[0] !== node.range[0] || node.parent.property.range[1] !== node.range[1]))
                    return;
                checkIdentifier(node);
            },
        };
    },
});
//# sourceMappingURL=no-illegal-constructors.cjs.map