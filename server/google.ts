import fs from "node:fs/promises";
import { google } from "googleapis";
import type { Credentials, OAuth2Client } from "google-auth-library";
import type { GoogleStatusPayload } from "../shared/types.js";
import { env } from "./env.js";
import { DATA_DIR, TOKENS_PATH } from "./paths.js";

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/drive.readonly"
];

function hasGoogleConfig() {
  return Boolean(env.googleClientId && env.googleClientSecret && env.googleRedirectUri);
}

async function readTokens(): Promise<Credentials | null> {
  try {
    const raw = await fs.readFile(TOKENS_PATH, "utf8");
    return JSON.parse(raw) as Credentials;
  } catch {
    return null;
  }
}

async function saveTokens(tokens: Credentials) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(TOKENS_PATH, `${JSON.stringify(tokens, null, 2)}\n`, "utf8");
}

function createOAuthClient(): OAuth2Client | null {
  if (!hasGoogleConfig()) return null;
  const client = new google.auth.OAuth2(env.googleClientId, env.googleClientSecret, env.googleRedirectUri);
  client.on("tokens", async (tokens) => {
    const existing = await readTokens();
    await saveTokens({ ...existing, ...tokens });
  });
  return client;
}

export async function getGoogleStatus(): Promise<GoogleStatusPayload> {
  const configured = hasGoogleConfig();
  const connected = configured && Boolean(await readTokens());
  return {
    configured,
    connected,
    authUrl: configured && !connected ? await getGoogleAuthUrl() : undefined
  };
}

export async function getGoogleAuthUrl() {
  const client = createOAuthClient();
  if (!client) return undefined;

  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES
  });
}

export async function handleGoogleCallback(code: string) {
  const client = createOAuthClient();
  if (!client) {
    throw new Error("Google OAuth is not configured");
  }

  const { tokens } = await client.getToken(code);
  await saveTokens(tokens);
  client.setCredentials(tokens);
}

export async function getAuthorizedGoogleClient(): Promise<OAuth2Client | null> {
  const client = createOAuthClient();
  if (!client) return null;

  const tokens = await readTokens();
  if (!tokens) return null;

  client.setCredentials(tokens);
  return client;
}
