export const BD_GEO_API_BASE = "https://bdapis.pro.bd/geo/v2.0";

export interface BdGeoItem {
  id: string;
  name: string;
  bn_name: string;
  url?: string;
  lat?: string;
  lon?: string;
}

interface BdGeoResponse {
  success: boolean;
  data?: BdGeoItem[];
  message?: string;
}

export const FALLBACK_DIVISIONS: BdGeoItem[] = [
  { id: "4", name: "Barisal", bn_name: "বরিশাল" },
  { id: "1", name: "Chattagram", bn_name: "চট্টগ্রাম" },
  { id: "6", name: "Dhaka", bn_name: "ঢাকা" },
  { id: "3", name: "Khulna", bn_name: "খুলনা" },
  { id: "8", name: "Mymensingh", bn_name: "ময়মনসিংহ" },
  { id: "2", name: "Rajshahi", bn_name: "রাজশাহী" },
  { id: "7", name: "Rangpur", bn_name: "রংপুর" },
  { id: "5", name: "Sylhet", bn_name: "সিলেট" },
];

export const FALLBACK_DHAKA_DISTRICTS: BdGeoItem[] = [
  { id: "47", name: "Dhaka", bn_name: "ঢাকা" },
  { id: "41", name: "Gazipur", bn_name: "গাজীপুর" },
  { id: "43", name: "Narayanganj", bn_name: "নারায়ণগঞ্জ" },
  { id: "40", name: "Narsingdi", bn_name: "নরসিংদী" },
  { id: "44", name: "Tangail", bn_name: "টাঙ্গাইল" },
];

let divisionsCache: BdGeoItem[] | null = null;
const districtsByDivisionCache = new Map<string, BdGeoItem[]>();
const upazilasByDistrictCache = new Map<string, BdGeoItem[]>();
const unionsByUpazilaCache = new Map<string, BdGeoItem[]>();

function sortByName(items: BdGeoItem[]): BdGeoItem[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}

async function fetchGeoEndpoint(
  path: string,
  signal?: AbortSignal
): Promise<BdGeoItem[]> {
  const response = await fetch(`${BD_GEO_API_BASE}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Geo API request failed (${response.status})`);
  }

  const payload = (await response.json()) as BdGeoResponse;
  if (!payload?.success || !Array.isArray(payload.data)) {
    throw new Error(payload?.message || "Invalid response from Geo API");
  }

  return sortByName(payload.data);
}

export async function fetchDivisions(signal?: AbortSignal): Promise<BdGeoItem[]> {
  if (divisionsCache) return divisionsCache;
  const items = await fetchGeoEndpoint("/divisions", signal);
  divisionsCache = items;
  return items;
}

export async function fetchDistrictsByDivision(
  divisionId: string,
  signal?: AbortSignal
): Promise<BdGeoItem[]> {
  const cached = districtsByDivisionCache.get(divisionId);
  if (cached) return cached;
  const items = await fetchGeoEndpoint(
    `/districts/${encodeURIComponent(divisionId)}`,
    signal
  );
  districtsByDivisionCache.set(divisionId, items);
  return items;
}

export async function fetchAllDistricts(signal?: AbortSignal): Promise<BdGeoItem[]> {
  const cached = districtsByDivisionCache.get("__all__");
  if (cached) return cached;
  const items = await fetchGeoEndpoint("/districts", signal);
  districtsByDivisionCache.set("__all__", items);
  return items;
}

export async function fetchUpazilasByDistrict(
  districtId: string,
  signal?: AbortSignal
): Promise<BdGeoItem[]> {
  const cached = upazilasByDistrictCache.get(districtId);
  if (cached) return cached;
  const items = await fetchGeoEndpoint(
    `/upazilas/${encodeURIComponent(districtId)}`,
    signal
  );
  upazilasByDistrictCache.set(districtId, items);
  return items;
}

export async function fetchUnionsByUpazila(
  upazilaId: string,
  signal?: AbortSignal
): Promise<BdGeoItem[]> {
  const cached = unionsByUpazilaCache.get(upazilaId);
  if (cached) return cached;
  const items = await fetchGeoEndpoint(
    `/unions/${encodeURIComponent(upazilaId)}`,
    signal
  );
  unionsByUpazilaCache.set(upazilaId, items);
  return items;
}
