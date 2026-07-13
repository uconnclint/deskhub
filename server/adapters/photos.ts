import fs from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import type { Response } from "express";
import { google } from "googleapis";
import type { DashboardSettings, PhotosPayload } from "../../shared/types.js";
import { getAuthorizedGoogleClient } from "../google.js";
import { PHOTO_CACHE_DIR } from "../paths.js";
import { cacheSafeFileName } from "../settings.js";

type PhotoMeta = {
  contentType: string;
};

async function fileExists(filePath: string) {
  return fs
    .access(filePath)
    .then(() => true)
    .catch(() => false);
}

function cachePaths(fileId: string) {
  const safeName = cacheSafeFileName(fileId);
  return {
    imagePath: path.join(PHOTO_CACHE_DIR, `${safeName}.img`),
    metaPath: path.join(PHOTO_CACHE_DIR, `${safeName}.json`)
  };
}

async function readPhotoMeta(metaPath: string): Promise<PhotoMeta> {
  try {
    return JSON.parse(await fs.readFile(metaPath, "utf8")) as PhotoMeta;
  } catch {
    return { contentType: "image/jpeg" };
  }
}

export async function getPhotos(settings: DashboardSettings): Promise<PhotosPayload> {
  const auth = await getAuthorizedGoogleClient();
  if (!auth) {
    return {
      ok: false,
      connected: false,
      message: "Google Drive is not connected",
      updatedAt: new Date().toISOString(),
      photos: []
    };
  }

  if (!settings.google.driveFolderId) {
    return {
      ok: false,
      connected: true,
      message: "Google Drive folder is not configured",
      updatedAt: new Date().toISOString(),
      photos: []
    };
  }

  try {
    const drive = google.drive({ version: "v3", auth });
    const response = await drive.files.list({
      q: `'${settings.google.driveFolderId}' in parents and mimeType contains 'image/' and trashed = false`,
      pageSize: 50,
      fields: "files(id,name,mimeType,modifiedTime)",
      orderBy: "modifiedTime desc"
    });

    return {
      ok: true,
      connected: true,
      updatedAt: new Date().toISOString(),
      photos: (response.data.files ?? []).map((file) => ({
        id: file.id ?? file.name ?? "photo",
        title: file.name ?? "Drive photo",
        imageUrl: `/api/photos/${encodeURIComponent(file.id ?? "")}/image`,
        updatedAt: file.modifiedTime ?? undefined
      }))
    };
  } catch (error) {
    return {
      ok: false,
      connected: true,
      message: error instanceof Error ? error.message : "Google Drive photos unavailable",
      updatedAt: new Date().toISOString(),
      photos: []
    };
  }
}

export async function streamDrivePhoto(fileId: string, response: Response) {
  const auth = await getAuthorizedGoogleClient();
  if (!auth) {
    response.status(401).send("Google Drive is not connected");
    return;
  }

  const { imagePath, metaPath } = cachePaths(fileId);
  await fs.mkdir(PHOTO_CACHE_DIR, { recursive: true });

  if (!(await fileExists(imagePath))) {
    const drive = google.drive({ version: "v3", auth });
    const driveResponse = await drive.files.get({ fileId, alt: "media" }, { responseType: "stream" });
    const contentType = String(driveResponse.headers["content-type"] ?? "image/jpeg");
    await pipeline(driveResponse.data, createWriteStream(imagePath));
    await fs.writeFile(metaPath, JSON.stringify({ contentType }), "utf8");
  }

  const meta = await readPhotoMeta(metaPath);
  response.type(meta.contentType);
  response.sendFile(imagePath);
}
