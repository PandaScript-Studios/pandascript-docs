"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bullets,
  Choice,
  card,
  code,
  FilesPanel,
  input,
  LanguagePicker,
  label,
  NumberField,
  Steps,
  StepTitle,
  secondaryButton,
} from "@/components/voicesentinel/BuilderUi";
import { BUNDLED_VOICESENTINEL_DEFAULTS as defaults } from "@/lib/voicesentinelDefaults.generated";
import {
  buildProcessorConfig,
  generateServerKey,
  type ProcessorAnswers,
  type SaveMode,
} from "@/lib/voicesentinelProcessor";

const SAVE_MODES: { value: SaveMode; label: string; hint: string }[] = [
  {
    value: "none",
    label: "Don't save",
    hint: "Recommended. Audio is transcribed and thrown away.",
  },
  {
    value: "flagged",
    label: "Flagged only",
    hint: "Keep audio that broke a rule, as evidence.",
  },
  {
    value: "all",
    label: "Everything",
    hint: "Keep all audio. Rarely needed and heavy on storage.",
  },
];

export default function VoiceSentinelProcessorBuilder() {
  const [a, setA] = useState<ProcessorAnswers>({
    languages: ["en"],
    peakPlayers: 100,
    cores: 4,
    ramGb: 8,
    port: 28472,
    serverKey: "",
    saveMode: "none",
    retentionDays: 7,
  });

  useEffect(() => {
    // A server-rendered key would be shared by everyone who loads the cached page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setA((s) => (s.serverKey ? s : { ...s, serverKey: generateServerKey() }));
  }, []);

  const set = <K extends keyof ProcessorAnswers>(
    key: K,
    value: ProcessorAnswers[K],
  ) => setA((s) => ({ ...s, [key]: value }));

  const out = useMemo(() => buildProcessorConfig(defaults.processor, a), [a]);
  const keyTooShort = a.serverKey.length > 0 && a.serverKey.length < 16;

  const warnings = [
    ...out.plan.warnings,
    ...(keyTooShort ? ["The server key must be at least 16 characters."] : []),
    ...(out.missing.length
      ? [`Set these by hand: ${out.missing.join(", ")}.`]
      : []),
  ];

  return (
    <div className="not-prose grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start">
      <form className="space-y-6 min-w-0" onSubmit={(e) => e.preventDefault()}>
        <fieldset className={card}>
          <legend className="sr-only">Machine</legend>
          <StepTitle n="01">The machine running the processor</StepTitle>
          <div className="grid gap-4 grid-cols-2">
            <NumberField
              id="p-cores"
              title="CPU cores"
              value={a.cores}
              min={1}
              max={256}
              onChange={(n) => set("cores", n)}
            />
            <NumberField
              id="p-ram"
              title="RAM (GB)"
              value={a.ramGb}
              min={1}
              max={1024}
              onChange={(n) => set("ramGb", n)}
            />
            <NumberField
              id="p-players"
              title="Players at peak"
              value={a.peakPlayers}
              min={1}
              max={5000}
              onChange={(n) => set("peakPlayers", n)}
            />
            <NumberField
              id="p-port"
              title="Port"
              value={a.port}
              min={1}
              max={65535}
              onChange={(n) => set("port", n)}
            />
          </div>
          <p className="text-xs text-fd-muted-foreground mt-4 leading-relaxed">
            Add up the players of every Minecraft server that will use this
            processor.
          </p>
        </fieldset>

        <fieldset className={card}>
          <legend className="sr-only">Languages</legend>
          <p className="font-semibold text-fd-foreground mb-1">
            <span className="text-fd-muted-foreground mr-2">02</span>Languages
            your players speak
          </p>
          <p className="text-xs text-fd-muted-foreground mb-4 leading-relaxed">
            One language is faster and more accurate. Several turn on automatic
            detection.
          </p>
          <LanguagePicker
            languages={a.languages}
            onChange={(l) => set("languages", l)}
          />
        </fieldset>

        <fieldset className={card}>
          <legend className="sr-only">Security and recordings</legend>
          <StepTitle n="03">Server key and recordings</StepTitle>
          <label htmlFor="p-key" className={label}>
            Server key (shared with the plugin)
          </label>
          <div className="flex gap-2">
            <input
              id="p-key"
              className={`${input} font-mono min-w-0`}
              value={a.serverKey}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => set("serverKey", e.target.value.trim())}
            />
            <button
              type="button"
              className={`${secondaryButton} shrink-0`}
              onClick={() => set("serverKey", generateServerKey())}
            >
              New
            </button>
          </div>
          <p className="text-xs text-fd-muted-foreground mt-2 mb-5 leading-relaxed">
            Made in your browser. Put the same key in the plugin&apos;s{" "}
            <code className={code}>server_key</code>.
          </p>
          <p className={label}>Save voice recordings</p>
          <div className="flex flex-wrap gap-2">
            {SAVE_MODES.map((m) => (
              <Choice
                key={m.value}
                active={a.saveMode === m.value}
                onClick={() => set("saveMode", m.value)}
              >
                {m.label}
              </Choice>
            ))}
          </div>
          <p className="text-xs text-fd-muted-foreground mt-2 leading-relaxed">
            {SAVE_MODES.find((m) => m.value === a.saveMode)?.hint}
          </p>
          {a.saveMode !== "none" && (
            <div className="mt-4 max-w-[12rem]">
              <NumberField
                id="p-retention"
                title="Keep for (days)"
                value={a.retentionDays}
                min={1}
                max={365}
                onChange={(n) => set("retentionDays", n)}
              />
            </div>
          )}
        </fieldset>

        <p className="text-xs text-fd-muted-foreground leading-relaxed">
          Everything is built in your browser. Nothing you type here is sent
          anywhere.
        </p>
      </form>

      <div className="space-y-6 min-w-0 xl:sticky xl:top-20">
        <section aria-live="polite" className={`${card} border-fd-primary/50`}>
          <p className={label}>Processor setup</p>
          <h2 className="text-xl sm:text-2xl font-semibold text-fd-foreground mb-4">
            {out.plan.workers} worker{out.plan.workers === 1 ? "" : "s"},{" "}
            {out.plan.model.replace("Systran/faster-whisper-", "Whisper ")}
          </h2>
          <Bullets reasons={out.plan.reasons} warnings={warnings} />
        </section>

        <FilesPanel
          files={[{ name: "config.json", text: out.json }]}
          version={defaults.version}
        />

        <Steps
          steps={[
            <>
              On the processor machine:{" "}
              <code className={code}>
                git clone https://github.com/jackh54/VoiceSentinel
              </code>{" "}
              and put <code className={code}>config.json</code> in{" "}
              <code className={code}>processor-voicesentinel/</code>.
            </>,
            <>
              Run <code className={code}>docker compose up -d</code> there. The
              first start downloads the Whisper model.
            </>,
            <>
              Open port <code className={code}>{a.port}</code>, or put the
              processor behind HTTPS and use{" "}
              <code className={code}>wss://</code>.
            </>,
            <>
              In the plugin&apos;s config.yml set{" "}
              <code className={code}>processor_connection_mode: CUSTOM</code>,{" "}
              <code className={code}>processor_websocket_url</code> to the
              processor&apos;s address, and{" "}
              <code className={code}>server_key</code> to the key above. The{" "}
              <Link
                href="/voicesentinel/plugin/config-builder/"
                className="text-fd-primary font-medium underline underline-offset-2"
              >
                plugin config builder
              </Link>{" "}
              can do this for you.
            </>,
          ]}
        />
      </div>
    </div>
  );
}
