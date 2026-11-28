import test from "node:test";
import assert from "node:assert/strict";

import {
  validateAdaptiveSecurity
} from "../src/security/adaptiveSecurity.js";

import {
  validateAdaptiveGeneration
} from "../src/security/secureGeneration.js";

function component(jsx) {
  return `export default function Wizard() {
    return ${jsx};
  }`;
}

test("static JSX is accepted", () => {
  assert.equal(
    validateAdaptiveSecurity(
      component("<main><h1>Financial wizard</h1></main>")
    ).valid,
    true
  );
});

test("static fragments are accepted", () => {
  assert.equal(
    validateAdaptiveSecurity(
      component("<><p>Step one</p><p>Step two</p></>")
    ).valid,
    true
  );
});

test("literal expressions are accepted", () => {
  assert.equal(
    validateAdaptiveSecurity(
      component('<main><p>{"Welcome"}</p></main>')
    ).valid,
    true
  );
});

test("approved component imports are accepted", () => {
  const code = `
    import { Card } from "@auragen/ui";
    export default function Wizard() {
      return <Card><p>Welcome</p></Card>;
    }
  `;

  assert.equal(validateAdaptiveSecurity(code).valid, true);
});

const unsafeCases = [
  [
    "side effect imports",
    'import "unknown-package"; ' + component("<main />")
  ],
  [
    "unapproved modules",
    'import x from "node:fs"; ' + component("<main />")
  ],
  [
    "top-level executable statements",
    'console.log("test"); ' + component("<main />")
  ],
  [
    "dynamic execution",
    component('<main>{eval("1")}</main>')
  ],
  [
    "constructor execution",
    component('<main>{new Function("return 1")()}</main>')
  ],
  [
    "network calls",
    component('<main>{fetch("/example")}</main>')
  ],
  [
    "browser storage access",
    component('<main>{localStorage.getItem("sample")}</main>')
  ],
  [
    "member expressions",
    component("<main>{window.location}</main>")
  ],
  [
    "dynamic imports",
    component('<main>{import("example")}</main>')
  ],
  [
    "event handlers",
    component('<div onClick={() => 1}>Click</div>')
  ],
  [
    "spread props",
    component("<div {...props} />")
  ],
  [
    "dangerous HTML",
    component('<div dangerouslySetInnerHTML={{__html:"sample"}} />')
  ],
  [
    "script tags",
    component("<script />")
  ],
  [
    "iframe tags",
    component("<iframe />")
  ],
  [
    "unapproved custom tags",
    component("<UnknownWidget />")
  ],
  [
    "member component tags",
    component("<React.Fragment />")
  ],
  [
    "external resource props",
    component('<div src="https://example.com" />')
  ],
  [
    "inline styles",
    component('<div style={{color:"red"}} />')
  ],
  [
    "duplicate props",
    component('<div id="one" id="two" />')
  ],
  [
    "async components",
    "export default async function Wizard() { return <main />; }"
  ],
  [
    "function parameters",
    "export default function Wizard(props) { return <main />; }"
  ],
  [
    "local executable statements",
    "export default function Wizard() { const x = 1; return <main />; }"
  ],
  [
    "object prototype keys",
    component('<main>{({__proto__: "sample"})}</main>')
  ],
  [
    "excessive nesting",
    component("<div>".repeat(40) + "</div>".repeat(40))
  ],
  [
    "oversized source",
    component("<main>" + "a".repeat(51000) + "</main>")
  ]
];

for (const [name, code] of unsafeCases) {
  test(`security rejects ${name}`, () => {
    const result = validateAdaptiveSecurity(code);

    assert.equal(result.valid, false);
    assert.ok(result.diagnostics.length > 0);
  });
}

test("combined validation accepts safe generation", () => {
  const result = validateAdaptiveGeneration({
    componentName: "Wizard",
    explanation: "Static financial interface",
    code: component("<main><h1>Welcome</h1></main>")
  });

  assert.equal(result.valid, true);
});

test("combined validation removes unsafe output", () => {
  const result = validateAdaptiveGeneration({
    componentName: "Wizard",
    explanation: "Invalid interface",
    code: component('<main>{fetch("/example")}</main>')
  });

  assert.equal(result.valid, false);
  assert.equal(result.output, null);
});

test("combined validation rejects malformed JSON", () => {
  const result = validateAdaptiveGeneration("invalid JSON");

  assert.equal(result.valid, false);
  assert.equal(result.output, null);
});
