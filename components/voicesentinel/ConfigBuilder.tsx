"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bullets,
  Check,
  Choice,
  card,
  code,
  FilesPanel,
  input,
  LanguagePicker,
  label,
  NumberField,
  type OutputFile,
  Steps,
  StepTitle,
} from "@/components/voicesentinel/BuilderUi";
import {
  type BuilderAnswers,
  buildFiles,
  type FreeRam,
  languageName,
  type VoicePlugin,
} from "@/lib/voicesentinelConfig";
import { BUNDLED_VOICESENTINEL_DEFAULTS as defaults } from "@/lib/voicesentinelDefaults.generated";
import {
  buildProcessorConfig,
  generateServerKey,
} from "@/lib/voicesentinelProcessor";

const VOICE_PLUGINS: { value: VoicePlugin; label: string }[] = [
  { value: "SVC", label: "Simple Voice Chat" },
  { value: "PLASMOVOICE", label: "PlasmoVoice" },
  { value: "AUTO", label: "Not sure" },
];

const RAM_OPTIONS: { value: FreeRam; label: string }[] = [
  { value: "lt1", label: "Under 1 GB" },
  { value: "1to2_5", label: "1 – 2.5 GB" },
  { value: "gte2_5", label: "2.5 GB or more" },
  { value: "unknown", label: "Not sure" },
];

export default function VoiceSentinelConfigBuilder() {
  const [answers, setAnswers] = useState<BuilderAnswers>({
    serverName: "",
    voicePlugin: "SVC",
    languages: ["en"],
    peakPlayers: 20,
    freeRam: "unknown",
    keepAudioLocal: false,
    ownProcessor: false,
    processorUrl: "",
    serverKey: "",
    consentGui: false,
    discordWebhook: "",
  });
  const [hardware, setHardware] = useState({ cores: 4, ramGb: 8 });

  // Generated in the browser after mount, so the key is never part of server-rendered HTML.
  useEffect(() => {
    // A server-rendered key would be shared by everyone who loads the cached page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnswers((a) =>
      a.serverKey ? a : { ...a, serverKey: generateServerKey() },
    );
  }, []);

  const set = <K extends keyof BuilderAnswers>(
    key: K,
    value: BuilderAnswers[K],
  ) => setAnswers((a) => ({ ...a, [key]: value }));

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const result = useMemo(
    () => buildFiles(defaults, answers, today),
    [answers, today],
  );
  const rec = result.recommendation;
  const selfHosted = rec.mode === "CUSTOM";

  const processor = useMemo(() => {
    if (!selfHosted || !answers.serverKey) return null;
    let port = 28472;
    try {
      const p = new URL(answers.processorUrl.trim()).port;
      if (p) port = Number(p);
    } catch {
      /* no or partial URL yet */
    }
    return buildProcessorConfig(defaults.processor, {
      languages: answers.languages,
      peakPlayers: answers.peakPlayers,
      cores: hardware.cores,
      ramGb: hardware.ramGb,
      port,
      serverKey: answers.serverKey,
      saveMode: "none",
      retentionDays: 7,
    });
  }, [selfHosted, answers, hardware]);

  const files: OutputFile[] = [
    { name: "config.yml", text: result.config },
    { name: "wordlist.txt", text: result.wordlist },
    ...(processor ? [{ name: "config.json", text: processor.json }] : []),
  ];

  const warnings = [
    ...rec.warnings,
    ...(processor ? processor.plan.warnings : []),
    ...(result.addedWordlistLanguages.length
      ? [
          `There is no built-in word list for ${result.addedWordlistLanguages.map(languageName).join(", ")}. Empty sections were added to wordlist.txt for you to fill in.`,
        ]
      : []),
    ...(result.missing.length
      ? [`Set these by hand: ${result.missing.join(", ")}.`]
      : []),
  ];

  const steps: React.ReactNode[] = [];
  if (processor) {
    steps.push(
      <>
        On your processor machine:{" "}
        <code className={code}>
          git clone https://github.com/jackh54/VoiceSentinel
        </code>
        , then put <code className={code}>config.json</code> in{" "}
        <code className={code}>processor-voicesentinel/</code>.
      </>,
      <>
        Run <code className={code}>docker compose up -d</code> there and open
        port <code className={code}>28472</code> (or put it behind HTTPS and use{" "}
        <code className={code}>wss://</code>).
      </>,
    );
  }
  steps.push(
    <>
      Open config.yml and paste your license key from{" "}
      <a
        href="https://key.pandascript.dev"
        target="_blank"
        rel="noopener noreferrer"
        className="text-fd-primary font-medium underline underline-offset-2"
      >
        key.pandascript.dev
      </a>{" "}
      into <code className={code}>license-key</code>
      {processor && !answers.processorUrl.trim() && (
        <>
          , and set <code className={code}>processor_websocket_url</code> to
          your processor&apos;s address
        </>
      )}
      .
    </>,
    <>
      Put config.yml in <code className={code}>plugins/VoiceSentinel/</code> and
      wordlist.txt in{" "}
      <code className={code}>plugins/VoiceSentinel/config/</code>, replacing the
      files there. Create the folders if the plugin hasn&apos;t run yet.
    </>,
  );
  if (result.addedWordlistLanguages.length) {
    steps.push(
      <>
        Add your {result.addedWordlistLanguages.map(languageName).join(" and ")}{" "}
        words to wordlist.txt.
      </>,
    );
  }
  steps.push(
    <>
      Restart the Minecraft server (not a reload).
      {rec.mode === "LOCAL" &&
        " The first start downloads the speech model, which takes a minute."}
    </>,
  );

  return (
    <div className="not-prose grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start">
      {/* Questions */}
      <form className="space-y-6 min-w-0" onSubmit={(e) => e.preventDefault()}>
        <fieldset className={card}>
          <legend className="sr-only">Your server</legend>
          <StepTitle n="01">Your server</StepTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vs-name" className={label}>
                Server name
              </label>
              <input
                id="vs-name"
                className={input}
                placeholder="My Minecraft server"
                value={answers.serverName}
                maxLength={64}
                onChange={(e) => set("serverName", e.target.value)}
              />
            </div>
            <NumberField
              id="vs-players"
              title="Players at peak"
              value={answers.peakPlayers}
              min={1}
              max={5000}
              onChange={(n) => set("peakPlayers", n)}
            />
          </div>
          <p className={`${label} mt-5`}>Voice chat mod</p>
          <div className="flex flex-wrap gap-2">
            {VOICE_PLUGINS.map((p) => (
              <Choice
                key={p.value}
                active={answers.voicePlugin === p.value}
                onClick={() => set("voicePlugin", p.value)}
              >
                {p.label}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset className={card}>
          <legend className="sr-only">Languages</legend>
          <p className="font-semibold text-fd-foreground mb-1">
            <span className="text-fd-muted-foreground mr-2">02</span>Languages
            your players speak
          </p>
          <p className="text-xs text-fd-muted-foreground mb-4 leading-relaxed">
            Pick every language. The first one is the main language and picks
            the word list.
          </p>
          <LanguagePicker
            languages={answers.languages}
            onChange={(l) => set("languages", l)}
          />
        </fieldset>

        <fieldset className={card}>
          <legend className="sr-only">Hosting</legend>
          <StepTitle n="03">Hosting</StepTitle>
          <p className={label}>Free RAM on your Minecraft server</p>
          <div className="flex flex-wrap gap-2 mb-5">
            {RAM_OPTIONS.map((o) => (
              <Choice
                key={o.value}
                active={answers.freeRam === o.value}
                onClick={() => set("freeRam", o.value)}
              >
                {o.label}
              </Choice>
            ))}
          </div>
          <div className="space-y-4">
            <Check
              checked={answers.keepAudioLocal}
              onChange={(v) => set("keepAudioLocal", v)}
              title="Keep voice audio on my server"
              hint="Never send audio to the PandaScript public pool. Uses On-Server Mode when you have the RAM."
            />
            <Check
              checked={answers.ownProcessor}
              onChange={(v) => set("ownProcessor", v)}
              title="I run my own VoiceSentinel processor"
              hint="You host the Docker processor yourself. Recommended automatically for 100+ players."
            />
          </div>
          {selfHosted && (
            <div className="mt-5 border-t border-fd-border pt-5 space-y-4">
              <p className="text-sm text-fd-foreground font-semibold">
                Your processor machine
              </p>
              <div>
                <label htmlFor="vs-url" className={label}>
                  Processor address (if you know it)
                </label>
                <input
                  id="vs-url"
                  className={input}
                  placeholder="wss://voice.example.com or ws://1.2.3.4:28472"
                  value={answers.processorUrl}
                  onChange={(e) => set("processorUrl", e.target.value)}
                />
              </div>
              <div className="grid gap-4 grid-cols-2">
                <NumberField
                  id="vs-cores"
                  title="CPU cores"
                  value={hardware.cores}
                  min={1}
                  max={256}
                  onChange={(n) => setHardware((h) => ({ ...h, cores: n }))}
                />
                <NumberField
                  id="vs-ram"
                  title="RAM (GB)"
                  value={hardware.ramGb}
                  min={1}
                  max={1024}
                  onChange={(n) => setHardware((h) => ({ ...h, ramGb: n }))}
                />
              </div>
              <p className="text-xs text-fd-muted-foreground leading-relaxed">
                Want more processor options (recordings, port, your own key)?
                Use the{" "}
                <Link
                  href="/voicesentinel/processor/config-builder/"
                  className="text-fd-primary font-medium underline underline-offset-2"
                >
                  processor config builder
                </Link>
                .
              </p>
            </div>
          )}
        </fieldset>

        <fieldset className={card}>
          <legend className="sr-only">Extras</legend>
          <StepTitle n="04">Extras</StepTitle>
          <div className="space-y-4">
            <Check
              checked={answers.consentGui}
              onChange={(v) => set("consentGui", v)}
              title="Ask players to accept the voice rules first"
              hint="Players confirm in a menu before their voice is processed. A good idea for servers in the EU."
            />
            <div>
              <label htmlFor="vs-discord" className={label}>
                Discord webhook for alerts (optional)
              </label>
              <input
                id="vs-discord"
                className={input}
                placeholder="https://discord.com/api/webhooks/…"
                value={answers.discordWebhook}
                onChange={(e) => set("discordWebhook", e.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <p className="text-xs text-fd-muted-foreground leading-relaxed">
          Everything is built in your browser. Nothing you type here is sent
          anywhere.
        </p>
      </form>

      {/* Result */}
      <div className="space-y-6 min-w-0 xl:sticky xl:top-20">
        <section aria-live="polite" className={`${card} border-fd-primary/50`}>
          <p className={label}>Recommended setup</p>
          <h2 className="text-xl sm:text-2xl font-semibold text-fd-foreground mb-4">
            {rec.headline}
          </h2>
          <Bullets
            reasons={
              processor
                ? [...rec.reasons, `Processor: ${processor.plan.modelLabel}.`]
                : rec.reasons
            }
            warnings={warnings}
          />
        </section>

        <FilesPanel files={files} version={defaults.version} />

        <Steps steps={steps} />
      </div>
    </div>
  );
}
