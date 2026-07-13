export type TemperatureUnit = "fahrenheit" | "celsius";

export type DashboardSettings = {
  display: {
    theme: "grand-central";
    soundEnabled: boolean;
    reduceMotion: boolean;
    brightness: number;
  };
  location: {
    label: string;
    latitude: number;
    longitude: number;
    timezone: string;
    temperatureUnit: TemperatureUnit;
  };
  sports: {
    teams: Array<{
      label: string;
      provider: "thesportsdb";
      league: string;
      teamId: string;
    }>;
  };
  news: {
    feeds: Array<{
      label: string;
      url: string;
    }>;
    maxItems: number;
  };
  google: {
    calendarIds: string[];
    driveFolderId: string;
    photoRefreshMinutes: number;
  };
  dashboard: {
    photoSeconds: number;
    headlineSeconds: number;
    refreshSeconds: number;
  };
};

export type ApiMeta = {
  ok: boolean;
  message?: string;
  updatedAt: string;
};

export type WeatherPayload = ApiMeta & {
  location: string;
  temperature: number | null;
  unit: "F" | "C";
  condition: string;
  windMph: number | null;
  humidity: number | null;
};

export type CalendarEvent = {
  id: string;
  calendarId: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
};

export type CalendarPayload = ApiMeta & {
  connected: boolean;
  events: CalendarEvent[];
};

export type PhotoItem = {
  id: string;
  title: string;
  imageUrl: string;
  updatedAt?: string;
};

export type PhotosPayload = ApiMeta & {
  connected: boolean;
  photos: PhotoItem[];
};

export type SportsItem = {
  id: string;
  team: string;
  league: string;
  opponent?: string;
  status: string;
  score?: string;
  startsAt?: string;
};

export type SportsPayload = ApiMeta & {
  items: SportsItem[];
};

export type NewsItem = {
  id: string;
  source: string;
  title: string;
  link?: string;
  publishedAt?: string;
};

export type NewsPayload = ApiMeta & {
  items: NewsItem[];
};

export type GoogleStatusPayload = {
  configured: boolean;
  connected: boolean;
  authUrl?: string;
};

export type DashboardPayload = {
  settings: DashboardSettings;
  weather: WeatherPayload;
  calendar: CalendarPayload;
  photos: PhotosPayload;
  sports: SportsPayload;
  news: NewsPayload;
  google: GoogleStatusPayload;
};
