"use client";

import { useState } from "react";
import { LANGUAGES, languageName } from "@/lib/voicesentinelConfig";

export const card = "rounded-xl border border-fd-border bg-fd-card p-5 sm:p-6";
export const input =
  "w-full rounded-lg bg-fd-background border border-fd-border focus:border-fd-primary px-3 py-2.5 text-fd-foreground text-sm outline-none transition-colors placeholder:text-fd-muted-foreground/60 min-h-[44px]";
export const label =
  "block text-xs font-semibold uppercase tracking-wider text-fd-muted-foreground mb-2";
export const primaryButton =
  "rounded-lg px-4 py-2.5 text-sm font-medium bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/90 transition-colors touch-manipulation min-h-[44px]";
export const secondaryButton =
  "rounded-lg px-4 py-2.5 text-sm font-medium border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent transition-colors touch-manipulation min-h-[44px]";

export function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium border transition-colors touch-manipulation min-h-[44px] ${
        active
          ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
          : "border-fd-border bg-fd-background text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export function Check({
  checked,
  onChange,
  title,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  hint: string;
}) {
  return (
    <label className="flex gap-3 items-start cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 accent-fd-primary shrink-0"
      />
      <span>
        <span className="block text-sm font-semibold text-fd-foreground">
          {title}
        </span>
        <span className="block text-xs text-fd-muted-foreground mt-1 leading-relaxed">
          {hint}
        </span>
      </span>
    </label>
  );
}

export function StepTitle({
  n,
  children,
}: {
  n: string;
  children: React.ReactNode;
}) {
  return (
    <p className="font-semibold text-fd-foreground mb-5">
      <span className="text-fd-muted-foreground mr-2">{n}</span>
      {children}
    </p>
  );
}

export function LanguagePicker({
  languages,
  onChange,
}: {
  languages: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (code: string) => {
    if (languages.includes(code)) {
      const next = languages.filter((l) => l !== code);
      if (next.length) onChange(next);
    } else {
      onChange([...languages, code]);
    }
  };
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <Choice
            key={l.code}
            active={languages.includes(l.code)}
            onClick={() => toggle(l.code)}
          >
            {l.name}
          </Choice>
        ))}
      </div>
      {languages.length > 1 && (
        <div className="mt-5">
          <p className={label}>Main language</p>
          <div className="flex flex-wrap gap-2">
            {languages.map((code, i) => (
              <Choice
                key={code}
                active={i === 0}
                onClick={() =>
                  onChange([code, ...languages.filter((l) => l !== code)])
                }
              >
                {languageName(code)}
              </Choice>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function NumberField({
  id,
  title,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  title: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {title}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        inputMode="numeric"
        className={input}
        value={value}
        onChange={(e) =>
          onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))
        }
      />
    </div>
  );
}

export function Bullets({
  reasons,
  warnings,
}: {
  reasons: string[];
  warnings: string[];
}) {
  return (
    <>
      <ul className="space-y-2 mb-4">
        {reasons.map((r) => (
          <li
            key={r}
            className="text-sm text-fd-muted-foreground leading-relaxed flex gap-2"
          >
            <span aria-hidden className="text-fd-primary">
              →
            </span>
            {r}
          </li>
        ))}
      </ul>
      {warnings.length > 0 && (
        <ul className="space-y-2 border-t border-fd-border pt-4">
          {warnings.map((w) => (
            <li
              key={w}
              className="text-sm text-fd-foreground leading-relaxed flex gap-2"
            >
              <span
                aria-hidden
                className="font-bold text-amber-600 dark:text-amber-400"
              >
                !
              </span>
              {w}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export type OutputFile = { name: string; text: string };

export function FilesPanel({
  files,
  version,
}: {
  files: OutputFile[];
  version: string;
}) {
  const [tab, setTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const current = files[Math.min(tab, files.length - 1)];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked; download still works */
    }
  };

  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Generated files"
        >
          {files.map((f, i) => (
            <Choice
              key={f.name}
              active={current.name === f.name}
              onClick={() => setTab(i)}
            >
              {f.name}
            </Choice>
          ))}
        </div>
        <span className="text-xs text-fd-muted-foreground">
          VoiceSentinel {version}
        </span>
      </div>
      <pre className="rounded-lg bg-fd-muted border border-fd-border p-4 text-[11px] sm:text-xs leading-relaxed text-fd-foreground overflow-auto max-h-[22rem] font-mono whitespace-pre">
        {current.text}
      </pre>
      <div className="flex flex-wrap gap-2 mt-4">
        {files.length > 1 && (
          <button
            type="button"
            onClick={() => {
              // Spaced out because browsers block several downloads started at once.
              files.forEach((f, i) => {
                setTimeout(() => download(f.name, f.text), i * 300);
              });
            }}
            className={primaryButton}
          >
            Download all {files.length} files
          </button>
        )}
        <button
          type="button"
          onClick={() => download(current.name, current.text)}
          className={files.length > 1 ? secondaryButton : primaryButton}
        >
          Download {current.name}
        </button>
        <button type="button" onClick={copy} className={secondaryButton}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Steps({ steps }: { steps: React.ReactNode[] }) {
  return (
    <section className={card}>
      <p className={label}>Next steps</p>
      <ol className="space-y-3 text-sm text-fd-muted-foreground leading-relaxed list-none">
        {steps.map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: steps are plain JSX rebuilt in a fixed order each render
          <li key={i} className="flex gap-3">
            <span className="text-fd-foreground font-semibold">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const code = "font-mono text-fd-foreground [overflow-wrap:anywhere]";
