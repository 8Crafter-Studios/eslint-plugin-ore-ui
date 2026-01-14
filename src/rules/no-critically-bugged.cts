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
// The above string is here to preserve the above license comment in the output.
import type { ParserServicesWithTypeInformation, TSESTree } from "@typescript-eslint/utils";
import { AST_NODE_TYPES, ESLintUtils } from "@typescript-eslint/utils";
import tsutils = require("ts-api-utils");
import ts from "typescript";
import { typeOrValueSpecifiersSchema, type TypeOrValueSpecifier, typeMatchesSomeSpecifier, valueMatchesSomeSpecifier } from "@typescript-eslint/type-utils";
import { getParserServices, nullThrows, type RuleListener } from "@typescript-eslint/utils/eslint-utils";

const createRule = ESLintUtils.RuleCreator<unknown /* TODO */>((name) => name /* `https://typescript-eslint.io/rules/${name}` */);
type IdentifierLike = TSESTree.Identifier | TSESTree.JSXIdentifier | TSESTree.PrivateIdentifier | TSESTree.Super;

type Options = [
    {
        allow?: TypeOrValueSpecifier[];
        ignoreBuiltInCriticallyBuggedMessages?: boolean;
        additionalCriticallyBuggedMessages?: CriticallyBuggedMessage[];
    },
];

type StringOrRegExpFilterItem =
    | string
    | {
          regex: string;
          flags?: string;
      };

type StringOrRegExpFilter = StringOrRegExpFilterItem | StringOrRegExpFilterItem[];

type CompiledStringOrRegExpFilterItem = string | RegExp;

type CompiledStringOrRegExpFilter = CompiledStringOrRegExpFilterItem | CompiledStringOrRegExpFilterItem[];

interface CriticallyBuggedMessage {
    message?: StringOrRegExpFilterItem;
    prefix:
        | {
              tagName: StringOrRegExpFilter;
          }
        | {
              prefix: StringOrRegExpFilter;
          }
        | {
              tagName: StringOrRegExpFilter;
              prefix: StringOrRegExpFilter;
          };
    reason?: string;
    reasonOverride?: string;
}

interface CompiledCriticallyBuggedMessage {
    message?: CompiledStringOrRegExpFilterItem;
    prefix:
        | {
              tagName: CompiledStringOrRegExpFilter;
          }
        | {
              prefix: CompiledStringOrRegExpFilter;
          }
        | {
              tagName: CompiledStringOrRegExpFilter;
              prefix: CompiledStringOrRegExpFilter;
          };
    reason?: string;
    reasonOverride?: string;
}

const builtInCriticallyBuggedMessages: CriticallyBuggedMessage[] = [
    {
        prefix: {
            tagName: [
                { regex: "^criticallyBugged$", flags: "i" },
                { regex: "^criticalBug$", flags: "i" },
                { regex: "^bugged2$", flags: "i" },
                { regex: "^bug2$", flags: "i" },
            ],
            prefix: ["Critical Bug", "Bug (Critical)", "Bug!!", "!!Bug"],
        },
    },
];

export = createRule({
    name: "no-critically-bugged",
    meta: {
        type: "problem",
        docs: {
            description: "Disallow critically bugged symbols",
            // recommended: true,
            // requiresTypeChecking: true,
        },
        messages: {
            criticallyBugged: `\`{{name}}\` has a critical bug`,
            criticallyBuggedWithReason: `\`{{name}}\` has a critical bug. {{reason}}`,
            criticallyBuggedReasonOverride: `{{reason}}`,
        },
        schema: [
            {
                type: "object",
                additionalProperties: false,
                properties: {
                    allow: {
                        ...typeOrValueSpecifiersSchema,
                        description: "Type specifiers that can be allowed.",
                    },
                    ignoreBuiltInCriticallyBuggedMessages: {
                        type: "boolean",
                        description: "Whether to ignore the built-in critically bugged messages.",
                    },
                    additionalCriticallyBuggedMessages: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                message: {
                                    oneOf: [
                                        { type: "string" },
                                        { type: "object", required: ["regex"], properties: { regex: { type: "string" }, flags: { type: "string" } } },
                                    ],
                                    description:
                                        "The message to filter JSDoc comments by, only matching JSDoc comments will cause a violation. If not provided, any JSDoc tag of the specified name will cause a violation.",
                                },
                                prefix: {
                                    type: "object",
                                    oneOf: [
                                        {
                                            type: "object",
                                            required: ["tagName"],
                                        },
                                        {
                                            type: "object",
                                            required: ["prefix"],
                                        },
                                        {
                                            type: "object",
                                            required: ["tagName", "prefix"],
                                        },
                                    ],
                                    properties: {
                                        tagName: {
                                            oneOf: [
                                                { type: "string" },
                                                { type: "object", required: ["regex"], properties: { regex: { type: "string" }, flags: { type: "string" } } },
                                                {
                                                    type: "array",
                                                    items: {
                                                        oneOf: [
                                                            { type: "string" },
                                                            {
                                                                type: "object",
                                                                required: ["regex"],
                                                                properties: { regex: { type: "string" }, flags: { type: "string" } },
                                                            },
                                                        ],
                                                    },
                                                },
                                            ],
                                            description:
                                                "The JSDoc tag name or a list of JSDoc tag names to filter by, should not be prefixed with '@'. ex. 'throws'",
                                        },
                                        prefix: {
                                            oneOf: [
                                                { type: "string" },
                                                { type: "object", required: ["regex"], properties: { regex: { type: "string" }, flags: { type: "string" } } },
                                                {
                                                    type: "array",
                                                    items: {
                                                        oneOf: [
                                                            { type: "string" },
                                                            {
                                                                type: "object",
                                                                required: ["regex"],
                                                                properties: { regex: { type: "string" }, flags: { type: "string" } },
                                                            },
                                                        ],
                                                    },
                                                },
                                            ],
                                            description:
                                                "The prefix to filter by, this is text that would be at the start of a line in the JSDoc, immediately followed by a colon, should not be suffixed with a colon. ex. 'Critical Bug' or 'Bug!!'",
                                        },
                                    },
                                    description:
                                        "The prefix filtering options, these are used to find the start of the bug description, only matching JSDoc comments will cause a violation.",
                                },
                                reason: {
                                    type: "string",
                                    description:
                                        "The reason for the violation, this is what will be reported, if not specified, the message will be the bug description. ex. If the reason is 'This does not work at all in CoHTML (Ore UI).', the message will be '`{{name}}` has a critical bug. This does not work at all in CoHTML (Ore UI).'",
                                },
                                reasonOverride: {
                                    type: "string",
                                    description:
                                        "The error message to report. This will take precedence over `reason`. Unlike reason, this does not prepend '`{{name}}` has a critical bug.' to the reason. ex. If the reason override is 'This does not work at all in CoHTML (Ore UI).', the message will be 'This does not work at all in CoHTML (Ore UI).'",
                                },
                            },
                            required: ["tagName"],
                            additionalProperties: false,
                            description: "An additional critically bugged message to check for.",
                        },
                        description: "Additional critically bugged messages to check for.",
                    },
                },
            },
        ],
        defaultOptions: [
            {
                allow: [],
                ignoreBuiltInCriticallyBuggedMessages: false,
                additionalCriticallyBuggedMessages: [],
            },
        ],
    },
    defaultOptions: [
        {
            allow: [],
            ignoreBuiltInCriticallyBuggedMessages: false,
            additionalCriticallyBuggedMessages: [],
        },
    ],
    create(context): RuleListener {
        const { jsDocParsingMode } = context.parserOptions;
        const allow: TypeOrValueSpecifier[] | undefined = (context.options as unknown as Options)[0]?.allow;
        const criticallyBuggedMessages: CompiledCriticallyBuggedMessage[] = (
            (context.options as unknown as Options)[0]?.additionalCriticallyBuggedMessages ?? []
        )
            .concat(((context.options as unknown as Options)[0]?.ignoreBuiltInCriticallyBuggedMessages ?? false) ? [] : builtInCriticallyBuggedMessages)
            .map(
                (message: CriticallyBuggedMessage): CompiledCriticallyBuggedMessage => ({
                    ...message,
                    message:
                        message.message ?
                            typeof message.message === "string" ?
                                message.message
                            :   new RegExp(message.message.regex, message.message.flags)
                        :   undefined,
                    prefix: Object.fromEntries(
                        Object.entries(message.prefix).map(([key, value]: [string, StringOrRegExpFilter]): [string, CompiledStringOrRegExpFilter] => [
                            key,
                            typeof value === "string" ? value
                            : value instanceof Array ?
                                value.map(
                                    (item: StringOrRegExpFilterItem): CompiledStringOrRegExpFilterItem =>
                                        typeof item === "string" ? item : new RegExp(item.regex, item.flags)
                                )
                            :   new RegExp(value.regex, value.flags),
                        ])
                    ) as CompiledCriticallyBuggedMessage["prefix"],
                })
            );
        if (!criticallyBuggedMessages.length) return {};

        if (jsDocParsingMode === "none" || jsDocParsingMode === "type-info") {
            throw new Error(`Cannot be used with jsDocParsingMode: '${jsDocParsingMode}'.`);
        }

        const services: ParserServicesWithTypeInformation = getParserServices(context);
        const checker: ts.TypeChecker = services.program.getTypeChecker();

        // Deprecated jsdoc tags can be added on some symbol alias, e.g.
        //
        // export { /** @deprecated */ foo }
        //
        // When we import foo, its symbol is an alias of the exported foo (the one
        // with the deprecated tag), which is itself an alias of the original foo.
        // Therefore, we carefully go through the chain of aliases and check each
        // immediate alias for deprecated tags
        function searchForCriticallyBuggedInAliasesChain(
            symbol: ts.Symbol | undefined,
            checkDeprecationsOfAliasedSymbol: boolean
        ): string | { override: string } | undefined {
            if (!symbol || !tsutils.isSymbolFlagSet(symbol, ts.SymbolFlags.Alias)) {
                return checkDeprecationsOfAliasedSymbol ? getJsDocCriticallyBugged(symbol) : undefined;
            }
            const targetSymbol: ts.Symbol = checker.getAliasedSymbol(symbol);
            while (tsutils.isSymbolFlagSet(symbol, ts.SymbolFlags.Alias)) {
                const reason: string | { override: string } | undefined = getJsDocCriticallyBugged(symbol);
                if (reason != null) {
                    return reason;
                }
                const immediateAliasedSymbol: ts.Symbol | undefined = symbol.getDeclarations() && checker.getImmediateAliasedSymbol(symbol);
                if (!immediateAliasedSymbol) {
                    break;
                }
                symbol = immediateAliasedSymbol;
                if (checkDeprecationsOfAliasedSymbol && symbol === targetSymbol) {
                    return getJsDocCriticallyBugged(symbol);
                }
            }
            return undefined;
        }

        function isDeclaration(node: IdentifierLike): boolean {
            const { parent } = node;

            switch (parent.type) {
                case AST_NODE_TYPES.ArrayPattern:
                    return parent.elements.includes(node as TSESTree.Identifier);

                case AST_NODE_TYPES.ClassExpression:
                case AST_NODE_TYPES.ClassDeclaration:
                case AST_NODE_TYPES.VariableDeclarator:
                case AST_NODE_TYPES.TSEnumMember:
                    return parent.id === node;

                case AST_NODE_TYPES.MethodDefinition:
                case AST_NODE_TYPES.PropertyDefinition:
                case AST_NODE_TYPES.AccessorProperty:
                    return parent.key === node;

                case AST_NODE_TYPES.Property:
                    // foo in "const { foo } = bar" will be processed twice, as parent.key
                    // and parent.value. The second is treated as a declaration.
                    if (parent.shorthand && parent.value === node) {
                        return parent.parent.type === AST_NODE_TYPES.ObjectPattern;
                    }
                    if (parent.value === node) {
                        return false;
                    }
                    return parent.parent.type === AST_NODE_TYPES.ObjectExpression;

                case AST_NODE_TYPES.AssignmentPattern:
                    // foo in "const { foo = "" } = bar" will be processed twice, as parent.parent.key
                    // and parent.left. The second is treated as a declaration.
                    return parent.left === node;

                case AST_NODE_TYPES.ArrowFunctionExpression:
                case AST_NODE_TYPES.FunctionDeclaration:
                case AST_NODE_TYPES.FunctionExpression:
                case AST_NODE_TYPES.TSDeclareFunction:
                case AST_NODE_TYPES.TSEmptyBodyFunctionExpression:
                case AST_NODE_TYPES.TSEnumDeclaration:
                case AST_NODE_TYPES.TSInterfaceDeclaration:
                case AST_NODE_TYPES.TSMethodSignature:
                case AST_NODE_TYPES.TSModuleDeclaration:
                case AST_NODE_TYPES.TSParameterProperty:
                case AST_NODE_TYPES.TSPropertySignature:
                case AST_NODE_TYPES.TSTypeAliasDeclaration:
                case AST_NODE_TYPES.TSTypeParameter:
                    return true;

                // treat `export import Bar = Foo;` (and `import Foo = require('...')`) as declarations
                case AST_NODE_TYPES.TSImportEqualsDeclaration:
                    return parent.id === node;

                default:
                    return false;
            }
        }

        function isInsideImport(node: TSESTree.Node): boolean {
            let current: TSESTree.Node = node;

            while (true) {
                switch (current.type) {
                    case AST_NODE_TYPES.ImportDeclaration:
                        return true;

                    case AST_NODE_TYPES.ArrowFunctionExpression:
                    case AST_NODE_TYPES.ExportAllDeclaration:
                    case AST_NODE_TYPES.ExportNamedDeclaration:
                    case AST_NODE_TYPES.BlockStatement:
                    case AST_NODE_TYPES.ClassDeclaration:
                    case AST_NODE_TYPES.TSInterfaceDeclaration:
                    case AST_NODE_TYPES.FunctionDeclaration:
                    case AST_NODE_TYPES.FunctionExpression:
                    case AST_NODE_TYPES.Program:
                    case AST_NODE_TYPES.TSUnionType:
                    case AST_NODE_TYPES.VariableDeclarator:
                        return false;

                    default:
                        current = current.parent;
                }
            }
        }

        function getJsDocCriticallyBugged(symbol: ts.Signature | ts.Symbol | undefined): string | { override: string } | undefined {
            let jsDocTags: ts.JSDocTagInfo[] | undefined;
            try {
                jsDocTags = symbol?.getJsDocTags(checker);
            } catch {
                // workaround for https://github.com/microsoft/TypeScript/issues/60024
                return undefined;
            }
            let tag: ts.JSDocTagInfo | undefined;
            let messageRule: CompiledCriticallyBuggedMessage | undefined;
            let messageString: string | undefined;
            jsDocTagLoop: for (const jsDocTag of jsDocTags ?? []) {
                let displayPartsString: string | undefined;
                for (const currentRule of criticallyBuggedMessages) {
                    if (!("tagName" in currentRule.prefix && currentRule.prefix.tagName)) continue;
                    if (
                        !(currentRule.prefix.tagName instanceof Array ?
                            currentRule.prefix.tagName.some((tagName: CompiledStringOrRegExpFilterItem): boolean =>
                                typeof tagName === "string" ? tagName === jsDocTag.name : tagName.test(jsDocTag.name)
                            )
                        : typeof currentRule.prefix.tagName === "string" ? currentRule.prefix.tagName === jsDocTag.name
                        : currentRule.prefix.tagName.test(jsDocTag.name))
                    )
                        continue;
                    if (!currentRule.message) {
                        tag = jsDocTag;
                        messageRule = currentRule;
                        messageString = displayPartsString;
                        break jsDocTagLoop;
                    }
                    if (typeof currentRule.message === "string") {
                        if (!jsDocTag.text || currentRule.message !== (displayPartsString ?? (displayPartsString = ts.displayPartsToString(jsDocTag.text))))
                            continue;
                        tag = jsDocTag;
                        messageRule = currentRule;
                        messageString = displayPartsString;
                        break jsDocTagLoop;
                    }
                    if (currentRule.message && currentRule.message.test(displayPartsString ?? (displayPartsString = ts.displayPartsToString(jsDocTag.text)))) {
                        tag = jsDocTag;
                        messageRule = currentRule;
                        messageString = displayPartsString;
                        break jsDocTagLoop;
                    }
                }
            }

            if (!tag || !messageRule) {
                let documentationComments: ts.SymbolDisplayPart[] | undefined;
                try {
                    documentationComments = symbol?.getDocumentationComment(checker);
                } catch {
                    // workaround for https://github.com/microsoft/TypeScript/issues/60024
                    return undefined;
                }
                let comment: ts.SymbolDisplayPart | undefined;
                let commentEntry: string | undefined;
                let messageRule: CompiledCriticallyBuggedMessage | undefined;
                let message: string | undefined;
                documentationCommentLoop: for (const documentationComment of documentationComments ?? []) {
                    if (documentationComment.kind !== "text") continue;
                    const documentationCommentEntries: string[] = documentationComment.text.split(/(?:\r?\n){2,}/g).map((v) => v.trim());
                    for (const documentationCommentEntry of documentationCommentEntries) {
                        if (!documentationCommentEntry) continue;
                        for (const currentRule of criticallyBuggedMessages) {
                            if (!("prefix" in currentRule.prefix && currentRule.prefix.prefix)) continue;
                            for (const prefix of currentRule.prefix.prefix instanceof Array ? currentRule.prefix.prefix : [currentRule.prefix.prefix]) {
                                let documentationMessage: string | undefined;
                                if (typeof prefix === "string") {
                                    if (prefix && documentationCommentEntry.split(":")[0] !== prefix) continue;
                                    documentationMessage =
                                        prefix ? documentationCommentEntry.split(":").slice(1).join(":").trimStart() : documentationCommentEntry;
                                } else {
                                    if (!prefix.test(documentationCommentEntry.split(":")[0]!)) continue;
                                    documentationMessage = documentationCommentEntry.split(":").slice(1).join(":").trimStart();
                                }
                                if (!currentRule.message) {
                                    comment = documentationComment;
                                    commentEntry = documentationCommentEntry;
                                    messageRule = currentRule;
                                    message = documentationMessage;
                                    break documentationCommentLoop;
                                }
                                if (typeof currentRule.message === "string") {
                                    if (!documentationCommentEntry || currentRule.message !== documentationMessage) continue;
                                    comment = documentationComment;
                                    commentEntry = documentationCommentEntry;
                                    messageRule = currentRule;
                                    message = documentationMessage;
                                    break documentationCommentLoop;
                                }
                                if (currentRule.message.test(documentationMessage)) {
                                    comment = documentationComment;
                                    commentEntry = documentationCommentEntry;
                                    messageRule = currentRule;
                                    message = documentationMessage;
                                    break documentationCommentLoop;
                                }
                            }
                        }
                    }
                }

                if (!comment || !commentEntry || !messageRule) return undefined;

                if (messageRule.reasonOverride) return { override: messageRule.reasonOverride };
                if (messageRule.reason) return messageRule.reason;

                return message;
            }

            if (messageRule.reasonOverride) return { override: messageRule.reasonOverride };
            if (messageRule.reason) return messageRule.reason;

            return messageString;
        }

        type CallLikeNode = TSESTree.CallExpression | TSESTree.JSXOpeningElement | TSESTree.NewExpression | TSESTree.TaggedTemplateExpression;

        function isNodeCalleeOfParent(node: TSESTree.Node): node is CallLikeNode {
            switch (node.parent?.type) {
                case AST_NODE_TYPES.NewExpression:
                case AST_NODE_TYPES.CallExpression:
                    return node.parent.callee === node;

                case AST_NODE_TYPES.TaggedTemplateExpression:
                    return node.parent.tag === node;

                case AST_NODE_TYPES.JSXOpeningElement:
                    return node.parent.name === node;

                default:
                    return false;
            }
        }

        function getCallLikeNode(node: TSESTree.Node): CallLikeNode | undefined {
            let callee: TSESTree.Node = node;

            while (callee.parent?.type === AST_NODE_TYPES.MemberExpression && callee.parent.property === callee) {
                callee = callee.parent;
            }

            return isNodeCalleeOfParent(callee) ? callee : undefined;
        }

        function getCallLikeCriticallyBugged(node: CallLikeNode): string | { override: string } | undefined {
            const tsNode = services.esTreeNodeToTSNodeMap.get(node.parent);

            // If the node is a direct function call, we look for its signature.
            const signature = nullThrows(checker.getResolvedSignature(tsNode as ts.CallLikeExpression), "Expected call like node to have signature");

            const symbol: ts.Symbol | undefined = services.getSymbolAtLocation(node);
            const aliasedSymbol: ts.Symbol | undefined =
                symbol != null && tsutils.isSymbolFlagSet(symbol, ts.SymbolFlags.Alias) ? checker.getAliasedSymbol(symbol) : symbol;
            const symbolDeclarationKind: ts.SyntaxKind | undefined = aliasedSymbol?.declarations?.[0]?.kind;
            // Properties with function-like types have "deprecated" jsdoc
            // on their symbols, not on their signatures:
            //
            // interface Props {
            //   /** @deprecated */
            //   property: () => 'foo'
            //   ^symbol^  ^signature^
            // }
            if (
                symbolDeclarationKind !== ts.SyntaxKind.MethodDeclaration &&
                symbolDeclarationKind !== ts.SyntaxKind.FunctionDeclaration &&
                symbolDeclarationKind !== ts.SyntaxKind.MethodSignature
            ) {
                return searchForCriticallyBuggedInAliasesChain(symbol, true) ?? getJsDocCriticallyBugged(signature) ?? getJsDocCriticallyBugged(aliasedSymbol);
            }
            return (
                searchForCriticallyBuggedInAliasesChain(
                    symbol,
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
                    false
                ) ?? getJsDocCriticallyBugged(signature)
            );
        }

        function getJSXAttributeCriticallyBugged(openingElement: TSESTree.JSXOpeningElement, propertyName: string): string | { override: string } | undefined {
            const tsNode = services.esTreeNodeToTSNodeMap.get(openingElement.name);

            const contextualType: ts.Type = nullThrows(
                checker.getContextualType(tsNode as ts.Expression),
                "Expected JSX opening element name to have contextualType"
            );

            const symbol: ts.Symbol | undefined = contextualType.getProperty(propertyName);

            return getJsDocCriticallyBugged(symbol);
        }

        function getCriticallyBuggedReason(node: IdentifierLike): string | { override: string } | undefined {
            const callLikeNode: CallLikeNode | undefined = getCallLikeNode(node);
            if (callLikeNode) {
                return getCallLikeCriticallyBugged(callLikeNode);
            }

            if (node.parent.type === AST_NODE_TYPES.JSXAttribute && node.type !== AST_NODE_TYPES.Super) {
                return getJSXAttributeCriticallyBugged(node.parent.parent, node.name);
            }

            if (node.parent.type === AST_NODE_TYPES.Property && node.type !== AST_NODE_TYPES.Super) {
                const property: ts.Symbol | undefined = services.getTypeAtLocation(node.parent.parent).getProperty(node.name);
                const propertySymbol: ts.Symbol | undefined = services.getSymbolAtLocation(node);
                const valueSymbol: ts.Symbol | undefined = checker.getShorthandAssignmentValueSymbol(propertySymbol?.valueDeclaration);
                return (
                    searchForCriticallyBuggedInAliasesChain(propertySymbol, true) ??
                    getJsDocCriticallyBugged(property) ??
                    getJsDocCriticallyBugged(propertySymbol) ??
                    getJsDocCriticallyBugged(valueSymbol)
                );
            }

            return searchForCriticallyBuggedInAliasesChain(services.getSymbolAtLocation(node), true);
        }

        function checkIdentifier(node: IdentifierLike): void {
            if (isDeclaration(node) || isInsideImport(node)) {
                return;
            }

            const reason: string | { override: string } | undefined = getCriticallyBuggedReason(node);

            if (reason == null) {
                return;
            }

            const type = services.getTypeAtLocation(node);
            if (typeMatchesSomeSpecifier(type, allow, services.program) || valueMatchesSomeSpecifier(node, allow, services.program, type)) {
                return;
            }

            const name: string = getReportedNodeName(node);

            context.report({
                ...(reason ?
                    typeof reason === "object" ?
                        {
                            messageId: "criticallyBuggedReasonOverride",
                            data: { name, reason: reason.override },
                        }
                    :   {
                            messageId: "criticallyBuggedWithReason",
                            data: { name, reason },
                        }
                :   {
                        messageId: "criticallyBugged",
                        data: { name },
                    }),
                node,
            });
        }

        function checkMemberExpression(node: TSESTree.MemberExpression): void {
            if (!node.computed) {
                return;
            }

            const propertyType: ts.Type = services.getTypeAtLocation(node.property);

            if (propertyType.isLiteral()) {
                const objectType: ts.Type = services.getTypeAtLocation(node.object);

                const propertyName: string = propertyType.isStringLiteral() ? propertyType.value : String(propertyType.value as number);

                const property: ts.Symbol | undefined = objectType.getProperty(propertyName);

                const reason: string | { override: string } | undefined = getJsDocCriticallyBugged(property);
                if (reason == null) {
                    return;
                }

                if (typeMatchesSomeSpecifier(objectType, allow, services.program)) {
                    return;
                }

                context.report({
                    ...(reason ?
                        typeof reason === "object" ?
                            {
                                messageId: "criticallyBuggedReasonOverride",
                                data: { name: propertyName, reason: reason.override },
                            }
                        :   {
                                messageId: "criticallyBuggedWithReason",
                                data: { name: propertyName, reason },
                            }
                    :   {
                            messageId: "criticallyBugged",
                            data: { name: propertyName },
                        }),
                    node: node.property,
                });
            }
        }

        return {
            Identifier(node: TSESTree.Identifier): void {
                const { parent } = node;

                if (parent.type === AST_NODE_TYPES.ExportNamedDeclaration || parent.type === AST_NODE_TYPES.ExportAllDeclaration) {
                    return;
                }

                // Computed identifier expressions are handled by checkMemberExpression
                if (parent.type === AST_NODE_TYPES.MemberExpression && parent.computed && parent.property === node) {
                    return;
                }

                if (parent.type === AST_NODE_TYPES.ExportSpecifier) {
                    // only deal with the alias (exported) side, not the local binding
                    if (parent.exported !== node) {
                        return;
                    }

                    const symbol = services.getSymbolAtLocation(node);
                    const aliasDeprecation = getJsDocCriticallyBugged(symbol);

                    if (aliasDeprecation != null) {
                        return;
                    }
                }

                // whether it's a plain identifier or the exported alias
                checkIdentifier(node);
            },
            JSXIdentifier(node: TSESTree.JSXIdentifier): void {
                if (node.parent.type !== AST_NODE_TYPES.JSXClosingElement) {
                    checkIdentifier(node);
                }
            },
            MemberExpression(node: TSESTree.MemberExpression): void {
                checkMemberExpression(node);
            },
            PrivateIdentifier(node: TSESTree.PrivateIdentifier): void {
                checkIdentifier(node);
            },
            Super(node: TSESTree.Super): void {
                checkIdentifier(node);
            },
        };
    },
});

function getReportedNodeName(node: IdentifierLike): string {
    if (node.type === AST_NODE_TYPES.Super) {
        return "super";
    }

    if (node.type === AST_NODE_TYPES.PrivateIdentifier) {
        return `#${node.name}`;
    }

    return node.name;
}
