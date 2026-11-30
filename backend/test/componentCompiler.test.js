import test from "node:test";
import assert from "node:assert/strict";

import {
  compileAdaptiveComponent,
  CompilationError,
  COMPONENT_TREE_VERSION
} from "../src/compiler/componentCompiler.js";

import {
  validateAdaptiveGeneration
} from "../src/security/secureGeneration.js";

function component(jsx) {
  return `export default function Wizard() {
    return ${jsx};
  }`;
}

test("compiler produces a versioned component tree", () => {
  const output = compileAdaptiveComponent(
    component("<main />")
  );

  assert.equal(output.version, COMPONENT_TREE_VERSION);
  assert.equal(output.componentName, "Wizard");
});

test("native elements are compiled", () => {
  const output = compileAdaptiveComponent(
    component("<main />")
  );

  assert.equal(output.tree.kind, "element");
  assert.equal(output.tree.name, "main");
});

test("nested JSX elements are compiled", () => {
  const output = compileAdaptiveComponent(
    component("<main><section><h1>Welcome</h1></section></main>")
  );

  assert.equal(
    output.tree.children[0].children[0].name,
    "h1"
  );
});

test("text nodes are compiled", () => {
  const output = compileAdaptiveComponent(
    component("<p>Hello AuraGen</p>")
  );

  assert.deepEqual(output.tree.children[0], {
    kind: "text",
    value: "Hello AuraGen"
  });
});

test("string expressions become text", () => {
  const output = compileAdaptiveComponent(
    component('<p>{"Welcome"}</p>')
  );

  assert.equal(output.tree.children[0].value, "Welcome");
});

test("numeric expressions become text", () => {
  const output = compileAdaptiveComponent(
    component("<p>{42}</p>")
  );

  assert.equal(output.tree.children[0].value, "42");
});

test("null children are omitted", () => {
  const output = compileAdaptiveComponent(
    component("<main>{null}</main>")
  );

  assert.equal(output.tree.children.length, 0);
});

test("boolean children are omitted", () => {
  const output = compileAdaptiveComponent(
    component("<main>{false}{true}</main>")
  );

  assert.equal(output.tree.children.length, 0);
});

test("fragments are compiled", () => {
  const output = compileAdaptiveComponent(
    component("<><p>One</p><p>Two</p></>")
  );

  assert.equal(output.tree.kind, "fragment");
  assert.equal(output.tree.children.length, 2);
});

test("static HTML attributes are preserved", () => {
  const output = compileAdaptiveComponent(
    component('<main className="p-4" id="workspace" />')
  );

  assert.equal(output.tree.props.className, "p-4");
  assert.equal(output.tree.props.id, "workspace");
});

test("approved components are compiled", () => {
  const output = compileAdaptiveComponent(`
    import { Card } from "@auragen/ui";
    export default function Wizard() {
      return <Card><p>Welcome</p></Card>;
    }
  `);

  assert.equal(output.tree.kind, "component");
  assert.equal(output.tree.name, "Card");
});

test("component aliases resolve to registered names", () => {
  const output = compileAdaptiveComponent(`
    import { Card as Panel } from "@auragen/ui";
    export default function Wizard() {
      return <Panel />;
    }
  `);

  assert.equal(output.tree.name, "Card");
});

test("numeric component props are preserved", () => {
  const output = compileAdaptiveComponent(`
    import { ProgressBar } from "@auragen/ui";
    export default function Wizard() {
      return <ProgressBar value={25} max={100} />;
    }
  `);

  assert.equal(output.tree.props.value, 25);
  assert.equal(output.tree.props.max, 100);
});

test("literal array props are preserved", () => {
  const output = compileAdaptiveComponent(`
    import { Stepper } from "@auragen/ui";
    export default function Wizard() {
      return <Stepper steps={["Personal", "Financial"]} currentStep={0} />;
    }
  `);

  assert.deepEqual(output.tree.props.steps, [
    "Personal",
    "Financial"
  ]);
});

test("compiled output survives JSON serialization", () => {
  const output = compileAdaptiveComponent(
    component('<main className="p-4"><p>Test</p></main>')
  );

  const decoded = JSON.parse(JSON.stringify(output));

  assert.equal(decoded.tree.name, "main");
  assert.equal(decoded.tree.props.className, "p-4");
});

test("compiler rejects executable expressions", () => {
  assert.throws(
    () => compileAdaptiveComponent(
      component('<main>{fetch("/example")}</main>')
    ),
    CompilationError
  );
});

test("compiler rejects event handlers", () => {
  assert.throws(
    () => compileAdaptiveComponent(
      component("<div onClick={() => 1} />")
    ),
    CompilationError
  );
});

test("compiler rejects unapproved elements", () => {
  assert.throws(
    () => compileAdaptiveComponent(
      component("<iframe />")
    ),
    CompilationError
  );
});

test("compiler rejects object children", () => {
  assert.throws(
    () => compileAdaptiveComponent(
      component('<main>{{label:"example"}}</main>')
    ),
    CompilationError
  );
});

test("compiler rejects unsafe imports", () => {
  assert.throws(
    () => compileAdaptiveComponent(
      'import "unknown-package"; ' + component("<main />")
    ),
    CompilationError
  );
});

test("secure generation includes compiled tree", () => {
  const result = validateAdaptiveGeneration({
    componentName: "Wizard",
    explanation: "A simplified interface",
    code: component("<main><p>Welcome</p></main>")
  });

  assert.equal(result.valid, true);
  assert.equal(result.output.compiled.tree.name, "main");
});

test("failed generation contains no compiled output", () => {
  const result = validateAdaptiveGeneration({
    componentName: "Wizard",
    explanation: "Invalid interface",
    code: component("<script />")
  });

  assert.equal(result.valid, false);
  assert.equal(result.output, null);
});
