import { parse } from "@babel/parser";

import {
  listComponentNames
} from "../design-system/index.js";

const SAFE_TAGS = new Set([
  "main", "section", "article", "div", "span",
  "h1", "h2", "h3", "h4", "p",
  "ul", "ol", "li", "strong", "em",
  "small", "label", "fieldset", "legend"
]);

const SAFE_HTML_PROPS = new Set([
  "className", "id", "role", "title",
  "htmlFor", "aria-label", "aria-describedby",
  "aria-live", "aria-hidden"
]);

const BLOCKED_PROPS = new Set([
  "dangerouslySetInnerHTML",
  "ref", "style", "src", "href",
  "srcDoc", "action", "formAction",
  "innerHTML", "__proto__", "constructor",
  "prototype"
]);

const MAX_SOURCE_LENGTH = 50000;
const MAX_NODES = 1000;
const MAX_DEPTH = 30;
const MAX_STRING_LENGTH = 2000;

export function validateAdaptiveSecurity(code) {
  const diagnostics = [];
  const imports = new Map();
  const supported = new Set(listComponentNames());

  let nodeCount = 0;

  function reject(code, message, node) {
    if (diagnostics.length >= 30) return;

    diagnostics.push({
      code,
      message,
      ...(node?.loc ? {
        line: node.loc.start.line,
        column: node.loc.start.column + 1
      } : {})
    });
  }

  function result() {
    return {
      valid: diagnostics.length === 0,
      diagnostics,
      nodeCount
    };
  }

  if (
    typeof code !== "string" ||
    !code.trim() ||
    code.length > MAX_SOURCE_LENGTH
  ) {
    reject("INVALID_SOURCE", "Invalid adaptive source size");
    return result();
  }

  let ast;

  try {
    ast = parse(code, {
      sourceType: "module",
      plugins: ["jsx"]
    });
  } catch {
    reject("INVALID_SYNTAX", "Invalid JavaScript or JSX");
    return result();
  }

  function count(node, depth) {
    nodeCount++;

    if (nodeCount > MAX_NODES || depth > MAX_DEPTH) {
      reject(
        "COMPLEXITY_LIMIT",
        "Generated interface exceeds complexity limits",
        node
      );

      return false;
    }

    return true;
  }

  function literal(node, depth) {
    if (!node || !count(node, depth)) return;

    switch (node.type) {
      case "StringLiteral":
        if (node.value.length > MAX_STRING_LENGTH) {
          reject("STRING_LIMIT", "Text exceeds size limit", node);
        }
        return;

      case "NumericLiteral":
        if (!Number.isFinite(node.value)) {
          reject("INVALID_NUMBER", "Invalid numeric value", node);
        }
        return;

      case "BooleanLiteral":
      case "NullLiteral":
        return;

      case "ArrayExpression":
        for (const item of node.elements) {
          if (!item) {
            reject("INVALID_ARRAY", "Sparse arrays are prohibited", node);
          } else {
            literal(item, depth + 1);
          }
        }
        return;

      case "ObjectExpression": {
        const keys = new Set();

        for (const property of node.properties) {
          if (
            property.type !== "ObjectProperty" ||
            property.computed ||
            property.shorthand
          ) {
            reject("UNSAFE_OBJECT", "Only static object properties are allowed", property);
            continue;
          }

          const key = property.key.name ?? property.key.value;

          if (
            typeof key !== "string" ||
            BLOCKED_PROPS.has(key) ||
            /^on/i.test(key) ||
            keys.has(key)
          ) {
            reject("UNSAFE_OBJECT_KEY", "Object key is not approved", property);
            continue;
          }

          keys.add(key);

          literal(property.value, depth + 1);
        }

        return;
      }

      default:
        reject(
          "EXECUTABLE_EXPRESSION",
          `Expression ${node.type} is not allowed`,
          node
        );
    }
  }

  function validateElement(node, depth = 0) {
    if (!node || !count(node, depth)) return;

    if (node.type === "JSXText") {
      if (node.value.length > MAX_STRING_LENGTH) {
        reject("STRING_LIMIT", "JSX text exceeds size limit", node);
      }

      return;
    }

    if (node.type === "JSXExpressionContainer") {
      if (node.expression.type === "JSXEmptyExpression") {
        return;
      }

      literal(node.expression, depth + 1);
      return;
    }

    if (node.type === "JSXFragment") {
      for (const child of node.children) {
        validateElement(child, depth + 1);
      }

      return;
    }

    if (node.type !== "JSXElement") {
      reject("UNSAFE_NODE", `Node ${node.type} is prohibited`, node);
      return;
    }

    const opening = node.openingElement;

    if (opening.name.type !== "JSXIdentifier") {
      reject("UNSAFE_TAG", "Member and namespaced tags are prohibited", opening);
      return;
    }

    const name = opening.name.name;
    const isHTML = SAFE_TAGS.has(name);
    const isComponent = imports.has(name);

    if (!isHTML && !isComponent) {
      reject("UNAPPROVED_TAG", `Tag ${name} is not approved`, opening);
    }

    const seen = new Set();

    for (const attribute of opening.attributes) {
      if (!count(attribute, depth + 1)) return;

      if (
        attribute.type !== "JSXAttribute" ||
        attribute.name.type !== "JSXIdentifier"
      ) {
        reject("UNSAFE_ATTRIBUTE", "Spread and namespaced props are prohibited", attribute);
        continue;
      }

      const key = attribute.name.name;

      if (
        BLOCKED_PROPS.has(key) ||
        /^on/i.test(key) ||
        seen.has(key)
      ) {
        reject("UNSAFE_PROP", `Prop ${key} is prohibited`, attribute);
        continue;
      }

      seen.add(key);

      if (isHTML && !SAFE_HTML_PROPS.has(key)) {
        reject("UNAPPROVED_PROP", `HTML prop ${key} is not approved`, attribute);
        continue;
      }

      if (attribute.value === null) continue;

      if (attribute.value.type === "StringLiteral") {
        literal(attribute.value, depth + 2);
        continue;
      }

      if (attribute.value.type === "JSXExpressionContainer") {
        literal(attribute.value.expression, depth + 2);
        continue;
      }

      reject("UNSAFE_PROP_VALUE", "Only literal props are allowed", attribute);
    }

    for (const child of node.children) {
      validateElement(child, depth + 1);
    }
  }

  let exported = null;

  for (const statement of ast.program.body) {
    if (!count(statement, 0)) break;

    if (statement.type === "ImportDeclaration") {
      if (
        statement.source.value !== "@auragen/ui" ||
        statement.specifiers.length === 0
      ) {
        reject("UNAPPROVED_IMPORT", "Only named design-system imports are allowed", statement);
        continue;
      }

      for (const specifier of statement.specifiers) {
        if (
          specifier.type !== "ImportSpecifier" ||
          !supported.has(specifier.imported.name)
        ) {
          reject("UNAPPROVED_COMPONENT", "Unsupported component import", specifier);
          continue;
        }

        imports.set(
          specifier.local.name,
          specifier.imported.name
        );
      }

      continue;
    }

    if (
      statement.type === "ExportDefaultDeclaration" &&
      !exported
    ) {
      exported = statement.declaration;
      continue;
    }

    reject(
      "UNSAFE_MODULE_STATEMENT",
      `Module statement ${statement.type} is prohibited`,
      statement
    );
  }

  if (ast.program.directives.length > 0) {
    reject("UNSAFE_DIRECTIVE", "Module directives are prohibited");
  }

  if (
    !exported ||
    exported.type !== "FunctionDeclaration" ||
    exported.async ||
    exported.generator ||
    exported.params.length !== 0 ||
    !exported.id
  ) {
    reject(
      "INVALID_COMPONENT",
      "Expected one named, synchronous default function without parameters",
      exported
    );

    return result();
  }

  const body = exported.body;

  if (
    body.directives.length !== 0 ||
    body.body.length !== 1 ||
    body.body[0].type !== "ReturnStatement"
  ) {
    reject(
      "UNSAFE_FUNCTION_BODY",
      "Component must contain only a JSX return statement",
      exported
    );

    return result();
  }

  const root = body.body[0].argument;

  if (
    !root ||
    !["JSXElement", "JSXFragment"].includes(root.type)
  ) {
    reject("INVALID_ROOT", "Component must return JSX", root);
    return result();
  }

  validateElement(root);

  return result();
}
