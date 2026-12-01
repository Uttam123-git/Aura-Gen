"use client";

const text = value =>
  typeof value === "string" ? value : "";

function Button({ children }) {
  return (
    <button
      type="button"
      disabled
      className="rounded-lg bg-indigo-600 px-4 py-2 font-medium opacity-70"
    >
      {children}
    </button>
  );
}

function Label({ children, required }) {
  return (
    <span className="block text-sm font-medium text-slate-300">
      {children}
      {required === true && <span className="text-red-400"> *</span>}
    </span>
  );
}

function TextInput({ label, placeholder }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm text-slate-300">
        {text(label)}
      </span>

      <input
        type="text"
        placeholder={text(placeholder)}
        disabled
        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
      />
    </label>
  );
}

function SelectField({ label, options }) {
  const items = Array.isArray(options) ? options : [];

  return (
    <label className="block space-y-2">
      <span className="text-sm text-slate-300">
        {text(label)}
      </span>

      <select
        disabled
        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
      >
        <option>Select an option</option>

        {items.map((item, index) => {
          const value = typeof item === "string"
            ? item
            : text(item?.label);

          return (
            <option key={index} value={value}>
              {value}
            </option>
          );
        })}
      </select>
    </label>
  );
}

function Checkbox({ label, checked }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked === true}
        disabled
        readOnly
      />

      {text(label)}
    </label>
  );
}

function Card({ title, description, children }) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-5">
      {title && (
        <h3 className="text-lg font-semibold">
          {text(title)}
        </h3>
      )}

      {description && (
        <p className="text-sm text-slate-400">
          {text(description)}
        </p>
      )}

      {children}
    </section>
  );
}

function Alert({ title, children }) {
  return (
    <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-4">
      {title && (
        <h3 className="mb-2 font-semibold">
          {text(title)}
        </h3>
      )}

      <div className="text-sm text-slate-300">
        {children}
      </div>
    </div>
  );
}

function Stepper({ steps, currentStep }) {
  const items = Array.isArray(steps) ? steps : [];

  const active = Number.isInteger(currentStep)
    ? currentStep
    : 0;

  return (
    <ol className="space-y-3">
      {items.map((item, index) => (
        <li
          key={index}
          className="flex items-center gap-3 text-sm"
          aria-current={index === active ? "step" : undefined}
        >
          <span className={
            "flex h-8 w-8 items-center justify-center rounded-full " +
            (index === active
              ? "bg-indigo-600"
              : "bg-slate-800")
          }>
            {index + 1}
          </span>

          {typeof item === "string"
            ? item
            : text(item?.label)}
        </li>
      ))}
    </ol>
  );
}

function ProgressBar({ value, max, label }) {
  const maximum = Number.isFinite(max) && max > 0
    ? max
    : 100;

  const current = Number.isFinite(value)
    ? Math.min(maximum, Math.max(0, value))
    : 0;

  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-300">
        {text(label) || "Progress"}
      </p>

      <progress
        aria-label={text(label) || "Progress"}
        value={current}
        max={maximum}
        className="h-3 w-full accent-indigo-500"
      />
    </div>
  );
}

function ChatBubble({ message, children }) {
  return (
    <div className="rounded-2xl bg-indigo-500/10 p-4 text-sm text-slate-200">
      {text(message)}
      {children}
    </div>
  );
}

export const componentRegistry = Object.freeze({
  Button,
  Label,
  TextInput,
  SelectField,
  Checkbox,
  Card,
  Alert,
  Stepper,
  ProgressBar,
  ChatBubble
});
