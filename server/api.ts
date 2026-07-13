import type { NextFunction, Request, Response } from "express";
import express from "express";
import type { DashboardPayload } from "../shared/types.js";
import { getCalendar } from "./adapters/calendar.js";
import { getNews } from "./adapters/news.js";
import { getPhotos, streamDrivePhoto } from "./adapters/photos.js";
import { getSports } from "./adapters/sports.js";
import { getWeather } from "./adapters/weather.js";
import { getGoogleAuthUrl, getGoogleStatus, handleGoogleCallback } from "./google.js";
import { loadSettings, saveSettings } from "./settings.js";

type AsyncRoute = (request: Request, response: Response, next: NextFunction) => Promise<void>;

function asyncRoute(route: AsyncRoute) {
  return (request: Request, response: Response, next: NextFunction) => {
    route(request, response, next).catch(next);
  };
}

export function createApiRouter() {
  const router = express.Router();

  router.get(
    "/health",
    asyncRoute(async (_request, response) => {
      response.json({
        ok: true,
        updatedAt: new Date().toISOString(),
        service: "deskhub"
      });
    })
  );

  router.get(
    "/settings",
    asyncRoute(async (_request, response) => {
      response.json(await loadSettings());
    })
  );

  router.put(
    "/settings",
    asyncRoute(async (request, response) => {
      response.json(await saveSettings(request.body));
    })
  );

  router.get(
    "/google/status",
    asyncRoute(async (_request, response) => {
      response.json(await getGoogleStatus());
    })
  );

  router.get(
    "/weather",
    asyncRoute(async (_request, response) => {
      response.json(await getWeather(await loadSettings()));
    })
  );

  router.get(
    "/calendar",
    asyncRoute(async (_request, response) => {
      response.json(await getCalendar(await loadSettings()));
    })
  );

  router.get(
    "/photos",
    asyncRoute(async (_request, response) => {
      response.json(await getPhotos(await loadSettings()));
    })
  );

  router.get(
    "/photos/:id/image",
    asyncRoute(async (request, response) => {
      const fileId = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id;
      await streamDrivePhoto(fileId, response);
    })
  );

  router.get(
    "/sports",
    asyncRoute(async (_request, response) => {
      response.json(await getSports(await loadSettings()));
    })
  );

  router.get(
    "/news",
    asyncRoute(async (_request, response) => {
      response.json(await getNews(await loadSettings()));
    })
  );

  router.get(
    "/dashboard",
    asyncRoute(async (_request, response) => {
      const settings = await loadSettings();
      const [weather, calendar, photos, sports, news, google] = await Promise.all([
        getWeather(settings),
        getCalendar(settings),
        getPhotos(settings),
        getSports(settings),
        getNews(settings),
        getGoogleStatus()
      ]);

      const payload: DashboardPayload = {
        settings,
        weather,
        calendar,
        photos,
        sports,
        news,
        google
      };

      response.json(payload);
    })
  );

  return router;
}

export function createAuthRouter() {
  const router = express.Router();

  router.get(
    "/google",
    asyncRoute(async (_request, response) => {
      const authUrl = await getGoogleAuthUrl();
      if (!authUrl) {
        response.redirect("/settings?google=missing-config");
        return;
      }
      response.redirect(authUrl);
    })
  );

  router.get(
    "/google/callback",
    asyncRoute(async (request, response) => {
      const code = typeof request.query.code === "string" ? request.query.code : "";
      if (!code) {
        response.redirect("/settings?google=missing-code");
        return;
      }
      await handleGoogleCallback(code);
      response.redirect("/settings?google=connected");
    })
  );

  return router;
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction) {
  console.error(error);
  response.status(500).json({
    ok: false,
    message: error instanceof Error ? error.message : "Unexpected server error",
    updatedAt: new Date().toISOString()
  });
}
