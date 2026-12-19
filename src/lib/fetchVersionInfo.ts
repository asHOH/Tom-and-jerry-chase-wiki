export interface VersionInfo {
  version: string;
  commitSha: string;
  buildTime: string;
  environment: string;
  packageVersion: string;
}

const VERSION_REQUEST_OPTIONS: RequestInit = {
  cache: 'no-store',
  headers: {
    'Cache-Control': 'no-cache',
  },
};

const buildVersionUrl = () => `/api/version/?_t=${Date.now()}`;

const requestVersion = async (): Promise<VersionInfo> => {
  const response = await fetch(buildVersionUrl(), VERSION_REQUEST_OPTIONS);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
};

let inFlight: Promise<VersionInfo> | undefined;
export function fetchVersionInfo() {
  inFlight ??= requestVersion().finally(() => {
    inFlight = undefined;
  });
  return inFlight;
}
