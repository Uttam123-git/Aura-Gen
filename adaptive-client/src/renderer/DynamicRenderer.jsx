"use client";

import {
  createElement,
  Fragment
} from "react";

import {
  componentRegistry
} from "./componentRegistry";

import {
  validateComponentTree
} from "./treeValidator.mjs";

const ELEMENT_STYLES = {
  main: "space-y-5",
  section: "space-y-4",
  article: "space-y-4",
  div: "space-y-3",
  h1: "text-2xl font-bold",
  h2: "text-xl font-semibold",
  h3: "text-lg font-semibold",
  h4: "font-semibold",
  p: "text-sm leading-relaxed text-slate-300",
  ul: "list-disc space-y-2 pl-5",
  ol: "list-decimal space-y-2 pl-5",
  fieldset: "space-y-3 rounded-lg border border-slate-700 p-4"
};

function renderNode(node, path = "root") {
  if (node.kind === "text") {
    return node.value;
  }

  const children = node.children.map((child, index) =>
    renderNode(child, `${path}-${index}`)
  );

  if (node.kind === "fragment") {
    return createElement(
      Fragment,
      { key: path },
      ...children
    );
  }

  if (node.kind === "component") {
    const Component = componentRegistry[node.name];

    const {
      className,
      ...safeProps
    } = node.props;

    return createElement(
      Component,
      {
        ...safeProps,
        key: path
      },
      ...children
    );
  }

  if (node.kind === "element") {
    return createElement(
      node.name,
      {
        key: path,
        className: ELEMENT_STYLES[node.name] || "",
        title: typeof node.props.title === "string"
          ? node.props.title
          : undefined,
        "aria-label": typeof node.props["aria-label"] === "string"
          ? node.props["aria-label"]
          : undefined
      },
      ...children
    );
  }

  throw new Error("Unsupported renderer node");
}

export default function DynamicRenderer({ compiled }) {
  const validation = validateComponentTree(compiled);

  if (!validation.valid) {
    return (
      <div role="alert" className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-5">
        <h3 className="font-semibold">
          Interface preview unavailable
        </h3>

        <p className="mt-2 text-sm text-slate-300">
          The generated component does not satisfy the
          frontend rendering policy. Your original form
          remains available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {renderNode(compiled.tree)}
    </div>
  );
}
