export function collectValidationIssues(
  sections,
  errors
) {
  if (!Array.isArray(sections)) return [];

  return sections.flatMap(section =>
    section.fields
      .filter(field =>
        Object.hasOwn(errors ?? {}, field.name)
      )
      .map(field => ({
        name: field.name,
        label: field.label,
        section: section.id,
        message: String(errors[field.name])
      }))
  );
}

export function focusField(
  name,
  root = globalThis.document
) {
  if (
    typeof name !== "string" ||
    !root ||
    typeof root.getElementById !== "function"
  ) {
    return false;
  }

  const element = root.getElementById(name);

  if (
    !element ||
    typeof element.focus !== "function"
  ) {
    return false;
  }

  element.focus();

  return true;
}
