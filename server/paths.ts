import path from "node:path";

export const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, "data");
export const CACHE_DIR = path.join(DATA_DIR, "cache");
export const PHOTO_CACHE_DIR = path.join(CACHE_DIR, "photos");
export const SETTINGS_PATH = path.join(DATA_DIR, "settings.json");
export const SETTINGS_EXAMPLE_PATH = path.join(DATA_DIR, "settings.example.json");
export const TOKENS_PATH = path.join(DATA_DIR, "tokens.json");
export const DIST_DIR = path.join(ROOT_DIR, "dist");
