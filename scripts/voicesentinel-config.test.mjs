// Run with: npm test (node --test, Node 24 strips the TypeScript types)

import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFiles, recommend } from "../lib/voicesentinelConfig.ts";
import { BUNDLED_VOICESENTINEL_DEFAULTS as D } from "../lib/voicesentinelDefaults.generated.ts";
import {
  buildProcessorConfig,
  generateServerKey,
  processorPlan,
} from "../lib/voicesentinelProcessor.ts";

const base = {
  serverName: "",
  voicePlugin: "AUTO",
  languages: ["en"],
  peakPlayers: 20,
  freeRam: "unknown",
  keepAudioLocal: false,
  ownProcessor: false,
  processorUrl: "",
  serverKey: "k3y-shared-between-both-files",
  consentGui: false,
  discordWebhook: "",
};

const value = (yml, re) => yml.match(re)?.[1];

test("English, no preference -> public pool", () => {
  assert.equal(recommend(base).mode, "PUBLIC");
});

test("English, keep audio local with RAM -> LOCAL ENGLISH", () => {
  const r = recommend({ ...base, keepAudioLocal: true, freeRam: "gte2_5" });
  assert.equal(r.mode, "LOCAL");
  assert.equal(r.profile, "ENGLISH");
});

test("English, keep audio local but under 1 GB -> public pool with a warning", () => {
  const r = recommend({ ...base, keepAudioLocal: true, freeRam: "lt1" });
  assert.equal(r.mode, "PUBLIC");
  assert.ok(r.warnings.length > 0);
});

test("Dutch event of 35+ players -> LOCAL MULTILANG, 4 threads", () => {
  const out = buildFiles(
    D,
    { ...base, languages: ["nl"], peakPlayers: 35, freeRam: "gte2_5" },
    "2026-11-13",
  );
  assert.equal(out.recommendation.mode, "LOCAL");
  assert.deepEqual(out.missing, []);
  assert.equal(
    value(out.config, /^processor_connection_mode: (\S+)/m),
    "LOCAL",
  );
  assert.equal(
    value(out.config, /^local_engine:\n {2}profile: (\S+)/m),
    "MULTILANG",
  );
  assert.equal(value(out.config, /^ {2}threads: (\S+)/m), "4");
  assert.match(
    out.config,
    /^languages:\n {2}enabled: \["nl"\]\n {2}default: "nl"$/m,
  );
  assert.deepEqual(out.addedWordlistLanguages, ["nl"]);
  assert.match(out.wordlist, /^\[NL-PROFANITY\]$/m);
  assert.match(out.wordlist, /^\[NL-MUTE\]$/m);
});

test("Japanese -> own processor", () => {
  assert.equal(recommend({ ...base, languages: ["ja"] }).mode, "CUSTOM");
});

test("Languages with a shipped word list get no new sections", () => {
  const out = buildFiles(
    D,
    { ...base, languages: ["de", "en"], freeRam: "gte2_5" },
    "2026-11-13",
  );
  assert.deepEqual(out.addedWordlistLanguages, []);
  assert.equal(out.wordlist, D.wordlist);
});

test("Comments and untouched keys survive; only the chosen keys change", () => {
  const out = buildFiles(
    D,
    {
      ...base,
      serverName: 'Panda "Event"',
      voicePlugin: "SVC",
      consentGui: true,
      discordWebhook: "https://discord.com/api/webhooks/1/abc",
    },
    "2026-11-13",
  );
  assert.deepEqual(out.missing, []);
  const body = out.config.split("\n").slice(2).join("\n");
  const before = D.config.split("\n");
  const after = body.split("\n");
  assert.equal(after.length, before.length);
  const changed = after.filter((l, i) => l !== before[i]);
  assert.deepEqual(changed, [
    'server_name: "Panda \\"Event\\""',
    "voice_backend: SVC",
    "  mode: GUI",
    "  enabled: true",
    '  webhook_url: "https://discord.com/api/webhooks/1/abc"',
  ]);
  // Inline comments are kept on edited lines.
  assert.match(out.config, /^consent:\n {2}mode: GUI$/m);
  assert.match(out.config, /^license-key: "YOUR-LICENSE-KEY-HERE"$/m);
});

test("100+ players -> self-hosted processor, 99 -> not", () => {
  assert.equal(recommend({ ...base, peakPlayers: 100 }).mode, "CUSTOM");
  assert.equal(recommend({ ...base, peakPlayers: 99 }).mode, "PUBLIC");
  assert.equal(
    recommend({
      ...base,
      languages: ["nl"],
      peakPlayers: 150,
      freeRam: "gte2_5",
    }).mode,
    "CUSTOM",
  );
});

test("CUSTOM writes the shared server key and a placeholder address", () => {
  const out = buildFiles(D, { ...base, peakPlayers: 120 }, "2026-11-13");
  assert.equal(
    value(out.config, /^server_key: (.+)$/m),
    '"k3y-shared-between-both-files"',
  );
  assert.equal(
    value(out.config, /^processor_websocket_url: (.+)$/m),
    '"ws://YOUR-PROCESSOR-ADDRESS:28472"',
  );
});

const proc = {
  languages: ["en"],
  peakPlayers: 120,
  cores: 8,
  ramGb: 16,
  port: 28472,
  serverKey: "k3y-shared-between-both-files",
  saveMode: "none",
  retentionDays: 7,
};

test("Processor config: self-hosted, shared key, sized to the hardware", () => {
  const { json, plan, missing } = buildProcessorConfig(D.processor, proc);
  const cfg = JSON.parse(json);
  assert.deepEqual(missing, []);
  assert.equal(cfg.pool_server, false);
  assert.equal(cfg.pool_server_load, undefined);
  assert.equal(cfg.server.server_key, proc.serverKey);
  assert.equal(cfg.transcription.model, "Systran/faster-whisper-medium");
  assert.equal(cfg.transcription.language, "en");
  assert.equal(cfg.transcription.beam_size, 1);
  assert.equal(cfg.processing.worker_count, 4);
  assert.equal(cfg.recordings.save_mode, "none");
  assert.ok(cfg.license_enforcement, "keeps the rest of the example");
  assert.equal(plan.workers, 4);
});

test("Processor plan: small machine and several languages", () => {
  const plan = processorPlan({
    ...proc,
    languages: ["nl", "en"],
    cores: 2,
    ramGb: 2,
    peakPlayers: 40,
  });
  assert.equal(plan.model, "Systran/faster-whisper-base");
  assert.equal(plan.language, "auto");
  assert.equal(plan.beamSize, 5);
  assert.equal(plan.workers, 1);
  assert.ok(plan.warnings.length >= 2);
});

test("Server keys are random and long enough for the plugin (16+ chars)", () => {
  const a = generateServerKey();
  assert.ok(a.length >= 16);
  assert.notEqual(a, generateServerKey());
  assert.match(a, /^[A-Za-z0-9_-]+$/);
});

test("Custom processor URL is written", () => {
  const out = buildFiles(
    D,
    { ...base, ownProcessor: true, processorUrl: "wss://vs.example.com" },
    "2026-11-13",
  );
  assert.equal(
    value(out.config, /^processor_websocket_url: (.+)$/m),
    '"wss://vs.example.com"',
  );
  assert.equal(
    value(out.config, /^processor_connection_mode: (\S+)/m),
    "CUSTOM",
  );
});
