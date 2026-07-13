import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import type { DashboardSettings } from "../shared/types.js";
import { DATA_DIR, SETTINGS_EXAMPLE_PATH, SETTINGS_PATH } from "./paths.js";

const SettingsSchema = z.object({
  display: z.object({
    theme: z.literal("grand-central").default("grand-central"),
    soundEnabled: z.boolean().default(false),
    reduceMotion: z.boolean().default(false),
    brightness: z.number().min(10).max(100).default(85)
  }),
  location: z.object({
    label: z.string().min(1).default("New York"),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    timezone: z.string().min(1).default("America/New_York"),
    temperatureUnit: z.enum(["fahrenheit", "celsius"]).default("fahrenheit")
  }),
  sports: z.object({
    teams: z
      .array(
        z.object({
          label: z.string().min(1),
          provider: z.literal("thesportsdb").default("thesportsdb"),
          league: z.string().min(1),
          teamId: z.string().min(1)
        })
      )
      .default([])
  }),
  news: z.object({
    feeds: z
      .array(
        z.object({
          label: z.string().min(1),
          url: z.string().url()
        })
      )
      .default([]),
    maxItems: z.number().int().min(1).max(24).default(8)
  }),
  google: z.object({
    calendarIds: z.array(z.string().min(1)).default(["primary"]),
    driveFolderId: z.string().default(""),
    photoRefreshMinutes: z.number().int().min(5).max(1440).default(60)
  }),
  dashboard: z.object({
    photoSeconds: z.number().int().min(5).max(300).default(18),
    headlineSeconds: z.number().int().min(5).max(120).default(9),
    refreshSeconds: z.number().int().min(30).max(3600).default(300)
  })
});

async function readJsonFile(filePath: string) {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

export async function loadSettings(): Promise<DashboardSettings> {
  const sourcePath = await fs
    .access(SETTINGS_PATH)
    .then(() => SETTINGS_PATH)
    .catch(() => SETTINGS_EXAMPLE_PATH);

  const raw = await readJsonFile(sourcePath);
  const parsed = SettingsSchema.parse(raw);
  return parsed;
}

export async function saveSettings(settings: DashboardSettings): Promise<DashboardSettings> {
  const parsed = SettingsSchema.parse(settings);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SETTINGS_PATH, `${JSON.stringify(parsed, null, 2)}\n`, "utf8");
  return parsed;
}

export function cacheSafeFileName(value: string) {
  return value.replace(/[^a-z0-9._-]/gi, "_");
}

export function resolveDataPath(...parts: string[]) {
  return path.join(DATA_DIR, ...parts);
}
