const HTML_TAGS = new Set([
  "main", "section", "article", "div", "span",
  "h1", "h2", "h3", "h4", "p",
  "ul", "ol", "li", "strong", "em",
  "small", "label", "fieldset", "legend"
]);

const COMPONENT_PROPS = {
  Button: ["variant", "size", "disabled", "type"],
  Label: ["htmlFor", "required"],
  TextInput: ["label", "placeholder", "type", "name", "id", "required", "disabled", "value"],
  SelectField: ["label", "options", "name", "id", "required", "disabled", "value"],
  Checkbox: ["label", "checked", "disabled", "name", "id"],
  Card: ["title", "description"],
  Alert: ["variant", "title"],
  Stepper: ["steps", "currentStep"],
  ProgressBar: ["value", "max", "label"],
  ChatBubble: ["role", "message"]
};

const HTML_PROPS = new Set([
  "title", "aria-label", "aria-describedby",
  "aria-live", "aria-hidden"
]);

function isRecord(value) {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);
}

function safeValue(value, depth = 0) {
  if (depth > 5) return false;

  if (value === null) return true;

  if (typeof value === "string") {
    return value.length <= 2000;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (typeof value === "boolean") {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length <= 100 &&
      value.every(item => safeValue(item, depth + 1));
  }

  if (isRecord(value)) {
    return Object.keys(value).length <= 20 &&
      Object.entries(value).every(([key, item]) =>
        !["__proto__", "constructor", "prototype"].includes(key) &&
        !/^on/i.test(key) &&
        safeValue(item, depth + 1)
      );
  }

  return false;
}

export function validateComponentTree(compiled) {
  const errors = [];

  let count = 0;

  function fail(message) {
    if (errors.length < 20) errors.push(message);
  }

  function visit(node, depth = 0) {
    count++;

    if (count > 1000 || depth > 30) {
      fail("Tree complexity exceeded");
      return;
    }

    if (!isRecord(node)) {
      fail("Invalid tree node");
      return;
    }

    if (node.kind === "text") {
      if (
        typeof node.value !== "string" ||
        node.value.length > 2000
      ) {
        fail("Invalid text node");
      }

      return;
    }

    if (node.kind !== "fragment") {
      let allowed;

      if (node.kind === "element" && HTML_TAGS.has(node.name)) {
        allowed = HTML_PROPS;
      } else if (
        node.kind === "component" &&
        Object.hasOwn(COMPONENT_PROPS, node.name)
      ) {
        allowed = new Set(COMPONENT_PROPS[node.name]);
      } else {
        fail("Unknown element or component");
        return;
      }

      if (!isRecord(node.props)) {
        fail("Invalid component props");
        return;
      }

      for (const [key, value] of Object.entries(node.props)) {
        if (key === "className") {
          if (typeof value !== "string" || value.length > 2000) {
            fail("Invalid className");
          }

          continue;
        }

        if (!allowed.has(key) || !safeValue(value)) {
          fail(`Unapproved prop: ${key}`);
        }
      }
    }

    if (!Array.isArray(node.children)) {
      fail("Invalid children");
      return;
    }

    if (node.children.length > 1000) {
      fail("Too many children");
      return;
    }

    for (const child of node.children) {
      if (count >= 1000) {
        fail("Tree complexity exceeded");
        break;
      }

      visit(child, depth + 1);
    }
  }

  if (
    !isRecord(compiled) ||
    compiled.version !== "1.0.0" ||
    typeof compiled.componentName !== "string" ||
    !/^[A-Z][A-Za-z0-9]*$/.test(compiled.componentName)
  ) {
    return {
      valid: false,
      errors: ["Invalid component tree envelope"]
    };
  }

  visit(compiled.tree);

  return {
    valid: errors.length === 0,
    errors
  };
}
