/// <reference lib="webworker" />
import { clientsClaim } from "workbox-core";
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import API_BASE_URL from "../api/config";
import type { User } from "../types/auth";
import {
  deleteRefreshToken,
  readRefreshToken,
  saveRefreshToken,
} from "./tokenStorage";

declare let self: ServiceWorkerGlobalScope;

const API_PATH = "masked",
  AUTH_SUFFIX = "masked",
  REFRESH_SUFFIX = "masked";

interface TokenPayload {
  refresh?: string;
  token?: string;
}

/* eslint-disable one-var */
let jwt: string | null = null,
  refreshToken: string | null = null,
  refreshPromise: Promise<boolean> | null = null,
  user: User | null = null;
/* eslint-enable one-var */

async function broadcast(message: {
  type: string;
  payload?: unknown;
}): Promise<void> {
  const clients = await self.clients.matchAll({
    includeUncontrolled: true,
    type: "window",
  });

  for (const client of clients) {
    client.postMessage(message);
  }
}

async function logout(): Promise<void> {
  jwt = null;
  refreshToken = null;
  user = null;
  await deleteRefreshToken().catch(reportError);
  await broadcast({ type: "LOGGED_OUT" });
}

async function applyTokens({ refresh, token }: TokenPayload): Promise<boolean> {
  if (!token) {
    return false;
  }

  jwt = token;
  refreshToken = refresh ?? refreshToken;
  if (refresh) {
    await saveRefreshToken(refresh).catch(reportError);
  }
  return true;
}

async function restoreRefreshToken(): Promise<void> {
  const storedToken = await readRefreshToken().catch(() => null);
  refreshToken ??= storedToken;
}

async function executeRefresh(baseUrl: string): Promise<boolean> {
  if (!refreshToken) {
    await restoreRefreshToken();
  }

  const currentRefresh = refreshToken;
  if (!currentRefresh) {
    return false;
  }

  // eslint-disable-next-line one-var
  const response = await fetch(
    new URL(`${API_PATH}${REFRESH_SUFFIX}`, baseUrl),
    {
      body: JSON.stringify({ refresh: currentRefresh }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    },
  );
  if (!response.ok) {
    return false;
  }

  // eslint-disable-next-line one-var
  const tokens = (await response.json()) as TokenPayload;

  // Une déconnexion pendant le rafraîchissement ne doit pas être annulée
  return refreshToken === currentRefresh && applyTokens(tokens);
}

async function refreshTokens(baseUrl: string): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = executeRefresh(baseUrl)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

async function completeLogin(
  request: Request,
  tokens: TokenPayload,
): Promise<Response> {
  if (!(await applyTokens(tokens))) {
    return new Response(null, { status: 401 });
  }

  const me = await fetch(new URL("../me", request.url), {
    headers: { Authorization: `Bearer ${jwt ?? ""}` },
  });
  if (!me.ok) {
    return new Response(null, { status: me.status });
  }

  user = (await me.json()) as User;
  await broadcast({ payload: user, type: "LOGGED_IN" });
  return new Response(null, { status: 200 });
}

registerRoute(
  ({ url }) => url.pathname.endsWith(AUTH_SUFFIX),
  async ({ request }) => {
    const response = await fetch(request);
    if (!response.ok) {
      return response;
    }

    return completeLogin(request, (await response.json()) as TokenPayload);
  },
  "POST",
);

function shouldSkipRefresh(request: Request, isRetry: boolean): boolean {
  const url = new URL(request.url);
  return (
    isRetry ||
    url.pathname.endsWith(AUTH_SUFFIX) ||
    url.pathname.endsWith(REFRESH_SUFFIX)
  );
}

async function fetchWithToken(
  request: Request,
  isRetry: boolean,
): Promise<Response> {
  const headers = new Headers(request.headers);
  if (jwt) {
    headers.set("Authorization", `Bearer ${jwt}`);
  }

  // La requête est clonée pour que son corps reste disponible pour le rejeu
  // eslint-disable-next-line one-var
  const response = await fetch(
    new Request(request.clone(), {
      credentials: "same-origin",
      headers,
      mode: "cors",
    }),
  );

  if (response.status !== 401) {
    return response;
  }
  if (
    shouldSkipRefresh(request, isRetry) ||
    !(await refreshTokens(request.url))
  ) {
    await logout();
    return response;
  }
  return fetchWithToken(request, true);
}

for (const method of ["GET", "POST", "PUT", "PATCH", "DELETE"] as const) {
  registerRoute(
    ({ url }) =>
      url.pathname.startsWith(`${API_PATH}/`) &&
      !url.pathname.endsWith(AUTH_SUFFIX),
    ({ request }) => fetchWithToken(request, false),
    method,
  );
}

async function fetchUser(): Promise<void> {
  const response = await fetchWithToken(
    new Request(`${API_BASE_URL}/me`),
    false,
  );
  if (!response.ok) {
    return;
  }

  // eslint-disable-next-line one-var
  const me = (await response.json()) as User;

  if (jwt) {
    user = me;
  }
}

async function init(): Promise<void> {
  if (!jwt) {
    await refreshTokens(API_BASE_URL);
  }

  if (!user && jwt) {
    await fetchUser();
  }

  if (user) {
    await broadcast({ payload: user, type: "LOGGED_IN" });
  }
}

self.addEventListener("message", (event) => {
  const message = event.data as { type?: string } | null;

  if (message?.type === "LOGOUT") {
    event.waitUntil(logout());
  } else if (message?.type === "INIT") {
    event.waitUntil(init());
  }
});

self.skipWaiting().catch(reportError);
clientsClaim();

// eslint-disable-next-line no-underscore-dangle
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

registerRoute(new NavigationRoute(createHandlerBoundToURL("index.html")));
