import test from "node:test";
import assert from "node:assert/strict";

import {
  validateComponentTree
} from "../src/renderer/treeValidator.mjs";

function envelope(tree) {
  return {
    version: "1.0.0",
    componentName: "Wizard",
    tree
  };
}

function element(name = "main", props = {}, children = []) {
  return {
    kind: "element",
    name,
    props,
    children
  };
}

function component(name, props = {}, children = []) {
  return {
    kind: "component",
    name,
    props,
    children
  };
}

function valid(tree) {
  return validateComponentTree(envelope(tree)).valid;
}

test("approved HTML element is accepted", () => {
  assert.equal(valid(element()), true);
});

test("approved component is accepted", () => {
  assert.equal(valid(component("Card")), true);
});

test("nested component trees are accepted", () => {
  assert.equal(valid(element("main", {}, [
    component("Card", {}, [
      { kind: "text", value: "Welcome" }
    ])
  ])), true);
});

test("fragments are accepted", () => {
  assert.equal(valid({
    kind: "fragment",
    children: [element("p")]
  }), true);
});

test("valid text nodes are accepted", () => {
  assert.equal(valid({
    kind: "text",
    value: "Welcome"
  }), true);
});

test("missing envelope is rejected", () => {
  assert.equal(validateComponentTree(null).valid, false);
});

test("unsupported schema version is rejected", () => {
  assert.equal(validateComponentTree({
    ...envelope(element()),
    version: "2.0.0"
  }).valid, false);
});

test("unknown component is rejected", () => {
  assert.equal(valid(component("Unknown")), false);
});

test("script element is rejected", () => {
  assert.equal(valid(element("script")), false);
});

test("iframe element is rejected", () => {
  assert.equal(valid(element("iframe")), false);
});

test("event handler prop is rejected", () => {
  assert.equal(valid(element("div", {
    onClick: "example"
  })), false);
});

test("dangerous HTML prop is rejected", () => {
  assert.equal(valid(element("div", {
    dangerouslySetInnerHTML: {
      __html: "example"
    }
  })), false);
});

test("external resource props are rejected", () => {
  assert.equal(valid(element("div", {
    src: "https://example.com"
  })), false);
});

test("prototype component name is rejected", () => {
  assert.equal(valid(component("constructor")), false);
});

test("unknown component props are rejected", () => {
  assert.equal(valid(component("Card", {
    unknown: "example"
  })), false);
});

test("approved literal component props are accepted", () => {
  assert.equal(valid(component("ProgressBar", {
    value: 50,
    max: 100
  })), true);
});

test("invalid numeric props are rejected", () => {
  assert.equal(valid(component("ProgressBar", {
    value: Infinity
  })), false);
});

test("oversized text is rejected", () => {
  assert.equal(valid({
    kind: "text",
    value: "a".repeat(2001)
  }), false);
});

test("invalid children are rejected", () => {
  assert.equal(valid({
    ...element(),
    children: "invalid"
  }), false);
});

test("excessive nesting is rejected", () => {
  let tree = element();

  for (let i = 0; i < 40; i++) {
    tree = element("div", {}, [tree]);
  }

  assert.equal(valid(tree), false);
});

test("excessive child count is rejected", () => {
  const children = Array.from(
    { length: 1001 },
    () => element("p")
  );

  assert.equal(valid(element("main", {}, children)), false);
});

test("prototype pollution keys are rejected", () => {
  const props = JSON.parse(
    '{"__proto__":{"example":true}}'
  );

  assert.equal(valid(component("Card", props)), false);
});
