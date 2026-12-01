// Builds a self-hosted VoiceSentinel processor config.json from a few hardware and server answers.
// Pure functions with no imports (see scripts/voicesentinel-config.test.mjs).
// The processor image is CPU-only (python:3.11-slim + CPU torch), so there is no GPU option.

export type SaveMode = "none" | "flagged" | "all";

export interface ProcessorAnswers {
  /** ISO 639-1 codes; the first is the main language. */
  languages: string[];
  peakPlayers: number;
  cores: number;
  ramGb: number;
  port: number;
  serverKey: string;
  saveMode: SaveMode;
  retentionDays: number;
}

export interface ProcessorPlan {
  model: string;
  modelLabel: string;
  language: string;
  cpuThreads: number;
  workers: number;
  beamSize: number;
  reasons: string[];
  warnings: string[];
}

/** Peak player count at which the plugin builder recommends a self-hosted processor. */
// Keep in sync with lib/voicesentinelConfig.ts.
export const SELF_HOST_PLAYER_THRESHOLD = 100;

const MODELS = {
  base: {
    id: "Systran/faster-whisper-base",
    label: "Whisper base (fastest, about 150 MB)",
  },
  small: {
    id: "Systran/faster-whisper-small",
    label: "Whisper small (balanced, about 500 MB)",
  },
  medium: {
    id: "Systran/faster-whisper-medium",
    label: "Whisper medium (most accurate on CPU, about 1.5 GB)",
  },
};

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

export function processorPlan(a: ProcessorAnswers): ProcessorPlan {
  const languages = a.languages.length ? a.languages : ["en"];
  const cores = clamp(Math.floor(a.cores) || 1, 1, 256);
  const reasons: string[] = [];
  const warnings: string[] = [];

  let size: keyof typeof MODELS;
  if (a.ramGb >= 8 && cores >= 8 && a.peakPlayers <= 150) size = "medium";
  else if (a.ramGb >= 4) size = "small";
  else size = "base";
  reasons.push(
    `${MODELS[size].label} fits ${a.ramGb} GB of RAM and ${cores} CPU cores.`,
  );

  const cpuThreads = 2;
  const workers = clamp(Math.floor(cores / cpuThreads), 1, 8);
  reasons.push(
    `${workers} transcription worker${workers === 1 ? "" : "s"} with ${cpuThreads} threads each uses the CPU without overloading it.`,
  );

  const beamSize = a.peakPlayers > SELF_HOST_PLAYER_THRESHOLD ? 1 : 5;
  if (beamSize === 1)
    reasons.push(
      "Beam size 1 keeps detection fast with lots of players talking at once.",
    );

  const language = languages.length === 1 ? languages[0] : "auto";
  reasons.push(
    language === "auto"
      ? "Language is detected automatically for each sentence."
      : `Speech is always read as ${language === "en" ? "English" : language.toUpperCase()}, which is faster and more accurate than detection.`,
  );

  if (a.ramGb < 4)
    warnings.push(
      "The processor needs at least 4 GB of RAM. 8 GB or more is recommended.",
    );
  if (cores < 4)
    warnings.push(
      "Fewer than 4 CPU cores will struggle when several players talk at once.",
    );
  if (a.peakPlayers > 150 && cores < 8)
    warnings.push(
      "For more than 150 players, use a machine with 8 or more CPU cores.",
    );
  if (a.saveMode !== "none")
    warnings.push(
      "Saving recordings means storing players' voices. Tell players and follow your local privacy law.",
    );

  return {
    model: MODELS[size].id,
    modelLabel: MODELS[size].label,
    language,
    cpuThreads,
    workers,
    beamSize,
    reasons,
    warnings,
  };
}

export function generateServerKey(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

type Json = Record<string, unknown>;

export function buildProcessorConfig(
  example: string,
  a: ProcessorAnswers,
): { json: string; plan: ProcessorPlan; missing: string[] } {
  const plan = processorPlan(a);
  const cfg = JSON.parse(example) as Json;
  const missing: string[] = [];

  // Pool-only settings mean nothing on a self-hosted processor.
  cfg.pool_server = false;
  delete cfg.pool_server_audit_log;
  delete cfg.pool_server_transcripts_dir;
  delete cfg.pool_server_load;

  const set = (path: string, value: unknown) => {
    const keys = path.split(".");
    let node: Json = cfg;
    for (const k of keys.slice(0, -1)) {
      const next = node[k];
      if (!next || typeof next !== "object") {
        missing.push(path);
        return;
      }
      node = next as Json;
    }
    node[keys[keys.length - 1]] = value;
  };

  set("server.port", clamp(Math.floor(a.port) || 28472, 1, 65535));
  set("server.server_key", a.serverKey);
  set("transcription.model", plan.model);
  set("transcription.language", plan.language);
  set("transcription.device", "cpu");
  set("transcription.compute_type", "int8");
  set("transcription.cpu_threads", plan.cpuThreads);
  set("transcription.beam_size", plan.beamSize);
  set("processing.worker_count", plan.workers);
  set("processing.stt_concurrency", plan.workers);
  set("recordings.save_mode", a.saveMode);
  set(
    "recordings.retention_days",
    clamp(Math.floor(a.retentionDays) || 7, 1, 365),
  );

  return { json: JSON.stringify(cfg, null, 2) + "\n", plan, missing };
}
