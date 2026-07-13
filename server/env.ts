import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4173),
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  googleRedirectUri:
    process.env.GOOGLE_REDIRECT_URI ?? `http://localhost:${process.env.PORT ?? 4173}/auth/google/callback`,
  sportsDbApiKey: process.env.THESPORTSDB_API_KEY ?? "3"
};

export const isProduction = env.nodeEnv === "production";
