// Google Calendar integration — OAuth token exchange/refresh, free/busy
// lookup and event creation via the REST API (no SDK needed).

/* eslint-disable @typescript-eslint/no-explicit-any */

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CAL_API = "https://www.googleapis.com/calendar/v3";
const SCOPE = "https://www.googleapis.com/auth/calendar";

export function isGoogleConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
}

const redirectUri = () =>
  process.env.GOOGLE_REDIRECT_URI ||
  "http://localhost:4000/api/calendar/google/callback";

export function buildAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: SCOPE,
    access_type: "offline", // gives us a refresh_token
    prompt: "consent", // re-issues refresh_token on re-connect
    state,
  });
  return `${AUTH_URL}?${params.toString()}`;
}

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body).toString(),
  });
  if (!res.ok) {
    throw new Error(`Google token request failed (${res.status}): ${await res.text()}`);
  }
  return (await res.json()) as TokenResponse;
}

export function exchangeCode(code: string): Promise<TokenResponse> {
  return tokenRequest({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
    redirect_uri: redirectUri(),
    grant_type: "authorization_code",
  });
}

// Returns a valid access token, refreshing (and persisting) if expired.
async function getAccessToken(availability: any): Promise<string> {
  const expiry = availability.google_token_expiry
    ? new Date(availability.google_token_expiry).getTime()
    : 0;
  if (availability.google_access_token && expiry > Date.now() + 60_000) {
    return availability.google_access_token;
  }

  const refreshed = await tokenRequest({
    refresh_token: availability.google_refresh_token,
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
    grant_type: "refresh_token",
  });

  await availability.update({
    google_access_token: refreshed.access_token,
    google_token_expiry: new Date(Date.now() + refreshed.expires_in * 1000),
  });
  return refreshed.access_token;
}

export function isGoogleConnected(availability: any): boolean {
  return (
    availability.provider === "google" &&
    Boolean(availability.google_refresh_token) &&
    isGoogleConfigured()
  );
}

export interface BusyInterval {
  start: string;
  end: string;
}

// Busy intervals from the owner's primary calendar. Errors degrade to
// "no busy info" so slot booking keeps working during a Google outage.
export async function getBusyIntervals(
  availability: any,
  timeMin: Date,
  timeMax: Date
): Promise<BusyInterval[]> {
  try {
    const token = await getAccessToken(availability);
    const res = await fetch(`${CAL_API}/freeBusy`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        timeMin: timeMin.toISOString(),
        timeMax: timeMax.toISOString(),
        items: [{ id: "primary" }],
      }),
    });
    if (!res.ok) throw new Error(`freeBusy ${res.status}: ${await res.text()}`);
    const data: any = await res.json();
    return data.calendars?.primary?.busy ?? [];
  } catch (err) {
    console.error("[gcal] free/busy lookup failed:", (err as Error).message);
    return [];
  }
}

// Creates the booked meeting on the owner's calendar. Returns the
// event id, or null if Google is unreachable (the meeting still books).
export async function createCalendarEvent(
  availability: any,
  event: { summary: string; description?: string; start: Date; end: Date }
): Promise<string | null> {
  try {
    const token = await getAccessToken(availability);
    const res = await fetch(`${CAL_API}/calendars/primary/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: event.summary,
        description: event.description,
        start: { dateTime: event.start.toISOString() },
        end: { dateTime: event.end.toISOString() },
      }),
    });
    if (!res.ok) throw new Error(`event create ${res.status}: ${await res.text()}`);
    const data: any = await res.json();
    return data.id ?? null;
  } catch (err) {
    console.error("[gcal] event creation failed:", (err as Error).message);
    return null;
  }
}

// True when a slot [start, start+minutes) overlaps any busy interval.
export function overlapsBusy(
  slotStartIso: string,
  slotMinutes: number,
  busy: BusyInterval[]
): boolean {
  const start = new Date(slotStartIso).getTime();
  const end = start + slotMinutes * 60_000;
  return busy.some(
    (b) => start < new Date(b.end).getTime() && end > new Date(b.start).getTime()
  );
}
