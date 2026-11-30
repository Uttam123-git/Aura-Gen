import { parse } from "@babel/parser";

import {
  validateAdaptiveSecurity
} from "../security/adaptiveSecurity.js";

const SAFE_TAGS = new Set([
  "main", "section", "article", "div", "span",
  "h1", "h2", "h3", "h4", "p",
  "ul", "ol", "li", "strong", "em",
  "small", "label", "fieldset", "legend"
]);

const SAFE_COMPONENTS = new Set([
  "Button", "Label", "TextInput", "SelectField",
  "Checkbox", "Card", "Alert", "Stepper",
  "ProgressBar", "ChatBubble"
]);

const BLOCKED_KEYS = new Set([
  "__proto__", "constructor", "prototype",
  "dangerouslySetInnerHTML", "ref", "style",
  "href", "src", "srcDoc", "action", "formAction"
]);

export const COMPONENT_TREE_VERSION = "1.0.0";

export class CompilationError extends Error {
  constructor(message, diagnostics = []) {
    super(message);
    this.name = "CompilationError";
    this.diagnostics = diagnostics;
  }
}

function safeKey(key) {
  return typeof key === "string" &&
    !BLOCKED_KEYS.has(key) &&
    !/^on/i.test(key);
}

function readLiteral(node, depth = 0) {
  if (!node || depth > 30) {
    throw new CompilationError("Invalid literal depth");
  }

  switch (node.type) {
    case "StringLiteral":
    case "BooleanLiteral":
      return node.value;

    case "NumericLiteral":
      if (!Number.isFinite(node.value)) {
        throw new CompilationError("Invalid number");
      }

      return node.value;

    case "NullLiteral":
      return null;

    case "ArrayExpression":
      return node.elements.map(
        item => readLiteral(item, depth + 1)
      );

    case "ObjectExpression": {
      const result = Object.create(null);

      for (const property of node.properties) {
        if (
          property.type !== "ObjectProperty" ||
          property.computed ||
          property.shorthand
        ) {
          throw new CompilationError("Unsupported object property");
        }

        const key = property.key.name ?? property.key.value;

        if (!safeKey(key) || Object.hasOwn(result, key)) {
          throw new CompilationError("Unsafe object key");
        }

        result[key] = readLiteral(
          property.value,
          depth + 1
        );
      }

      return result;
    }

    default:
      throw new CompilationError(
        `Unsupported expression: ${node.type}`
      );
  }
}

export function compileAdaptiveComponent(code) {
  const security = validateAdaptiveSecurity(code);

  if (!security.valid) {
    throw new CompilationError(
      "Source failed adaptive security validation",
      security.diagnostics
    );
  }

  const ast = parse(code, {
    sourceType: "module",
    plugins: ["jsx"]
  });

  const imports = new Map();

  for (const statement of ast.program.body) {
    if (statement.type !== "ImportDeclaration") continue;

    if (statement.source.value !== "@auragen/ui") {
      throw new CompilationError("Unapproved import source");
    }

    for (const specifier of statement.specifiers) {
      const name = specifier.imported?.name;

      if (!SAFE_COMPONENTS.has(name)) {
        throw new CompilationError("Unapproved component");
      }

      imports.set(specifier.local.name, name);
    }
  }

  const declaration = ast.program.body.find(
    node => node.type === "ExportDefaultDeclaration"
  )?.declaration;

  const root = declaration?.body?.body?.[0]?.argument;

  if (!root || !declaration.id?.name) {
    throw new CompilationError("Missing component root");
  }

  let nodeCount = 0;

  function compileNode(node, depth = 0) {
    nodeCount++;

    if (depth > 30 || nodeCount > 1000) {
      throw new CompilationError("Component complexity exceeded");
    }

    if (node.type === "JSXText") {
      const value = node.value.replace(/\s+/g, " ");

      return value.trim()
        ? { kind: "text", value }
        : null;
    }

    if (node.type === "JSXExpressionContainer") {
      if (node.expression.type === "JSXEmptyExpression") {
        return null;
      }

      const value = readLiteral(node.expression);

      if (value === null || typeof value === "boolean") {
        return null;
      }

      if (
        typeof value !== "string" &&
        typeof value !== "number"
      ) {
        throw new CompilationError(
          "Only scalar values are supported as JSX children"
        );
      }

      return {
        kind: "text",
        value: String(value)
      };
    }

    if (node.type === "JSXFragment") {
      return {
        kind: "fragment",
        children: node.children
          .map(child => compileNode(child, depth + 1))
          .filter(child => child !== null)
      };
    }

    if (node.type !== "JSXElement") {
      throw new CompilationError("Unsupported JSX node");
    }

    const opening = node.openingElement;

    if (opening.name.type !== "JSXIdentifier") {
      throw new CompilationError("Unsupported element name");
    }

    const localName = opening.name.name;

    const componentName = imports.get(localName);

    if (!componentName && !SAFE_TAGS.has(localName)) {
      throw new CompilationError("Unapproved element");
    }

    const props = Object.create(null);

    for (const attribute of opening.attributes) {
      if (
        attribute.type !== "JSXAttribute" ||
        attribute.name.type !== "JSXIdentifier"
      ) {
        throw new CompilationError("Unsupported attribute");
      }

      const key = attribute.name.name;

      if (!safeKey(key) || Object.hasOwn(props, key)) {
        throw new CompilationError("Unsafe component prop");
      }

      if (attribute.value === null) {
        props[key] = true;
      } else if (attribute.value.type === "StringLiteral") {
        props[key] = attribute.value.value;
      } else if (
        attribute.value.type === "JSXExpressionContainer"
      ) {
        props[key] = readLiteral(attribute.value.expression);
      } else {
        throw new CompilationError("Unsupported prop value");
      }
    }

    return {
      kind: componentName ? "component" : "element",
      name: componentName || localName,
      props,
      children: node.children
        .map(child => compileNode(child, depth + 1))
        .filter(child => child !== null)
    };
  }

  const tree = compileNode(root);

  const output = {
    version: COMPONENT_TREE_VERSION,
    componentName: declaration.id.name,
    nodeCount,
    tree
  };

  if (JSON.stringify(output).length > 100000) {
    throw new CompilationError("Compiled output exceeds size limit");
  }

  return output;
}
