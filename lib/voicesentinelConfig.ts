// Builds a VoiceSentinel config.yml and wordlist.txt from a buyer's answers.
// Pure functions with no imports, so scripts/voicesentinel-config.test.mjs can run them under plain Node.
// Edits are line-level replacements of known keys, so every comment in the default file survives.

export type VoicePlugin = "AUTO" | "SVC" | "PLASMOVOICE";
export type FreeRam = "unknown" | "lt1" | "1to2_5" | "gte2_5";
export type ConnectionMode = "PUBLIC" | "LOCAL" | "CUSTOM";

export interface BuilderAnswers {
  serverName: string;
  voicePlugin: VoicePlugin;
  /** ISO 639-1 codes. The first one is the main language. */
  languages: string[];
  peakPlayers: number;
  freeRam: FreeRam;
  keepAudioLocal: boolean;
  ownProcessor: boolean;
  processorUrl: string;
  /** Shared secret written to both the plugin and the processor config in CUSTOM mode. */
  serverKey: string;
  consentGui: boolean;
  discordWebhook: string;
}

export interface Recommendation {
  mode: ConnectionMode;
  profile: "ENGLISH" | "MULTILANG";
  threads: number;
  headline: string;
  reasons: string[];
  warnings: string[];
}

export interface BuildResult {
  config: string;
  wordlist: string;
  recommendation: Recommendation;
  changes: { key: string; value: string }[];
  /** Keys the default file no longer has, so they could not be set. */
  missing: string[];
  addedWordlistLanguages: string[];
}

/** Peak players at which a self-hosted processor is recommended. Keep in sync with lib/voicesentinelProcessor.ts. */
export const SELF_HOST_PLAYER_THRESHOLD = 100;

export const LANGUAGES: { code: string; name: string }[] = [
  { code: "en", name: "English" },
  { code: "nl", name: "Dutch" },
  { code: "de", name: "German" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "pt", name: "Portuguese" },
  { code: "it", name: "Italian" },
  { code: "pl", name: "Polish" },
  { code: "sv", name: "Swedish" },
  { code: "da", name: "Danish" },
  { code: "fi", name: "Finnish" },
  { code: "cs", name: "Czech" },
  { code: "sk", name: "Slovak" },
  { code: "hu", name: "Hungarian" },
  { code: "ro", name: "Romanian" },
  { code: "bg", name: "Bulgarian" },
  { code: "hr", name: "Croatian" },
  { code: "sl", name: "Slovenian" },
  { code: "el", name: "Greek" },
  { code: "et", name: "Estonian" },
  { code: "lv", name: "Latvian" },
  { code: "lt", name: "Lithuanian" },
  { code: "mt", name: "Maltese" },
  { code: "ru", name: "Russian" },
  { code: "uk", name: "Ukrainian" },
  { code: "tr", name: "Turkish" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "id", name: "Indonesian" },
  { code: "vi", name: "Vietnamese" },
];

/** Languages the On-Server MULTILANG model (Parakeet TDT 0.6b v3) understands. */
export const ON_SERVER_MULTILANG = new Set([
  "bg",
  "hr",
  "cs",
  "da",
  "nl",
  "en",
  "et",
  "fi",
  "fr",
  "de",
  "el",
  "hu",
  "it",
  "lv",
  "lt",
  "mt",
  "pl",
  "pt",
  "ro",
  "sk",
  "sl",
  "es",
  "sv",
  "ru",
  "uk",
]);

export function languageName(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.name ?? code.toUpperCase();
}

function threadsFor(players: number): number {
  if (players > 100) return 6;
  if (players > 30) return 4;
  return 2;
}

function list(codes: string[]): string {
  const names = codes.map(languageName);
  return names.length <= 1
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export function recommend(a: BuilderAnswers): Recommendation {
  const languages = a.languages.length ? a.languages : ["en"];
  const threads = threadsFor(a.peakPlayers);
  const reasons: string[] = [];
  const warnings: string[] = [];
  const englishOnly = languages.every((l) => l === "en");

  const custom = (why: string[]): Recommendation => {
    reasons.push(...why);
    if (!a.processorUrl.trim())
      warnings.push(
        "Put your processor's address (ws:// or wss://) in processor_websocket_url once it is running.",
      );
    reasons.push(
      "server_key already matches the processor config.json built below.",
    );
    return {
      mode: "CUSTOM",
      profile: "ENGLISH",
      threads,
      headline: "Your own processor",
      reasons,
      warnings,
    };
  };

  if (a.ownProcessor) {
    return custom([
      "You run your own processor, so the plugin connects to it directly.",
    ]);
  }

  if (a.peakPlayers >= SELF_HOST_PLAYER_THRESHOLD) {
    return custom([
      `At ${SELF_HOST_PLAYER_THRESHOLD}+ players, a processor on its own machine keeps up with voice traffic and keeps the load off your Minecraft server.`,
      "Use a VPS or dedicated machine with 4+ CPU cores and 8 GB+ RAM.",
    ]);
  }

  if (englishOnly) {
    if (a.keepAudioLocal && a.freeRam !== "lt1") {
      reasons.push("Audio never leaves your machine.");
      reasons.push(
        "The English model is fast and checks every hit twice before it warns or mutes.",
      );
      if (a.freeRam === "unknown")
        warnings.push(
          "On-Server Mode needs about 1 GB of free RAM. Check your host's panel before you start.",
        );
      return {
        mode: "LOCAL",
        profile: "ENGLISH",
        threads,
        headline: "On-Server Mode (English)",
        reasons,
        warnings,
      };
    }
    reasons.push(
      "Nothing to install or host: the plugin connects to the PandaScript public pool.",
    );
    if (a.keepAudioLocal)
      warnings.push(
        "On-Server Mode needs about 1 GB of free RAM, so this uses the public pool instead. Free up RAM to keep audio local.",
      );
    return {
      mode: "PUBLIC",
      profile: "ENGLISH",
      threads,
      headline: "Public pool",
      reasons,
      warnings,
    };
  }

  const unsupported = languages.filter((l) => !ON_SERVER_MULTILANG.has(l));
  if (unsupported.length) {
    return custom([
      `${list(unsupported)} need${unsupported.length === 1 ? "s" : ""} the Whisper model, which runs in your own processor.`,
      "Run it with Docker on a machine with 4 GB+ RAM (8 GB recommended).",
    ]);
  }

  reasons.push(
    `The multi-language model understands ${list(languages)}, right on your server.`,
  );
  reasons.push(
    "The public pool and the English model only understand English.",
  );
  if (a.freeRam === "lt1" || a.freeRam === "1to2_5") {
    warnings.push(
      "The multi-language model needs about 2.5 GB of free RAM. Add RAM, or run your own processor on another machine.",
    );
  } else if (a.freeRam === "unknown") {
    warnings.push(
      "The multi-language model needs about 2.5 GB of free RAM. Check your host's panel before you start.",
    );
  }
  return {
    mode: "LOCAL",
    profile: "MULTILANG",
    threads,
    headline: "On-Server Mode (multi-language)",
    reasons,
    warnings,
  };
}

const yamlString = (s: string) => JSON.stringify(s);

/** Replaces the value of a top-level key, keeping any trailing comment. */
function setTop(text: string, key: string, value: string): string | null {
  const re = new RegExp(
    `^(${esc(key)}:)[ \\t]*[^#\\n]*?([ \\t]+#[^\\n]*)?$`,
    "m",
  );
  if (!re.test(text)) return null;
  return text.replace(
    re,
    (_m, k: string, comment?: string) => `${k} ${value}${comment ?? ""}`,
  );
}

/** Replaces `  key:` inside a top-level `section:` block, keeping any trailing comment. */
function setNested(
  text: string,
  section: string,
  key: string,
  value: string,
): string | null {
  const lines = text.split("\n");
  const start = lines.findIndex((l) =>
    new RegExp(`^${esc(section)}:\\s*(#.*)?$`).test(l),
  );
  if (start < 0) return null;
  const keyRe = new RegExp(`^(  ${esc(key)}:)[ \\t]*[^#]*?([ \\t]+#.*)?$`);
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^[^\s#]/.test(line)) break;
    const m = keyRe.exec(line);
    if (m) {
      lines[i] = `${m[1]} ${value}${m[2] ?? ""}`;
      return lines.join("\n");
    }
  }
  return null;
}

function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
}

function wordlistLanguages(wordlist: string): Set<string> {
  const found = new Set<string>();
  for (const m of wordlist.matchAll(/^\s*\[([A-Za-z]{2,3})-[A-Za-z]+\]\s*$/gm))
    found.add(m[1].toLowerCase());
  return found;
}

export function buildFiles(
  defaults: { version: string; config: string; wordlist: string },
  answers: BuilderAnswers,
  generatedOn: string,
): BuildResult {
  const rec = recommend(answers);
  const languages = answers.languages.length ? answers.languages : ["en"];
  const changes: { key: string; value: string }[] = [];
  const missing: string[] = [];
  let config = defaults.config;

  const apply = (path: string, value: string) => {
    const dot = path.indexOf(".");
    const next =
      dot < 0
        ? setTop(config, path, value)
        : setNested(config, path.slice(0, dot), path.slice(dot + 1), value);
    if (next === null) {
      missing.push(path);
      return;
    }
    config = next;
    changes.push({ key: path, value });
  };

  apply("processor_connection_mode", rec.mode);
  if (rec.mode === "LOCAL") {
    apply("local_engine.profile", rec.profile);
    apply("local_engine.threads", String(rec.threads));
  }
  if (rec.mode === "CUSTOM") {
    apply(
      "processor_websocket_url",
      yamlString(
        answers.processorUrl.trim() || "ws://YOUR-PROCESSOR-ADDRESS:28472",
      ),
    );
    if (answers.serverKey) apply("server_key", yamlString(answers.serverKey));
  }
  if (answers.serverName.trim())
    apply("server_name", yamlString(answers.serverName.trim()));
  apply("voice_backend", answers.voicePlugin);
  if (answers.consentGui) apply("consent.mode", "GUI");
  if (answers.discordWebhook.trim()) {
    apply("discord.enabled", "true");
    apply("discord.webhook_url", yamlString(answers.discordWebhook.trim()));
  }
  apply("languages.enabled", JSON.stringify(languages).replace(/,/g, ", "));
  apply("languages.default", yamlString(languages[0]));

  const header =
    `# Generated by docs.pandascript.dev/voicesentinel/plugin/config-builder on ${generatedOn} for VoiceSentinel ${defaults.version}.\n` +
    `# Paste your license key below, then put this file in plugins/VoiceSentinel/ and restart the server.\n`;
  config = header + config;

  const shipped = wordlistLanguages(defaults.wordlist);
  const addedWordlistLanguages = languages.filter((l) => !shipped.has(l));
  let wordlist = defaults.wordlist;
  if (addedWordlistLanguages.length) {
    wordlist = wordlist.replace(/\s*$/, "\n");
    for (const code of addedWordlistLanguages) {
      const tag = code.toUpperCase();
      wordlist +=
        `\n# ============================================================\n` +
        `# ${languageName(code)} (added by the config builder)\n` +
        `# Add one word per line. PROFANITY alerts staff, MODERATE warns, MUTE auto-mutes.\n` +
        `# ============================================================\n` +
        `[${tag}-PROFANITY]\n\n[${tag}-MODERATE]\n\n[${tag}-MUTE]\n`;
    }
  }

  return {
    config,
    wordlist,
    recommendation: rec,
    changes,
    missing,
    addedWordlistLanguages,
  };
}
