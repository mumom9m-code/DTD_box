import { createHash } from "crypto";
import { supabaseAdmin } from "./supabase/admin";

export interface GeoResult {
  lat: number;
  lng: number;
  cached: boolean;
}

function normalize(address: string): string {
  return address.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Geocode via Google, backed by a Postgres cache so the same address
 * is never billed twice. Cache is keyed on a hash of the normalized text.
 */
export async function geocodeAddress(address: string): Promise<GeoResult | null> {
  const admin = supabaseAdmin();
  const hash = createHash("sha256").update(normalize(address)).digest("hex");

  const { data: hit } = await admin
    .from("geocode_cache")
    .select("lat,lng")
    .eq("address_hash", hash)
    .maybeSingle();
  if (hit) return { lat: hit.lat, lng: hit.lng, cached: true };

  const url =
    "https://maps.googleapis.com/maps/api/geocode/json?address=" +
    encodeURIComponent(address) +
    "&region=sa&key=" +
    process.env.GOOGLE_GEOCODING_API_KEY;
  const res = await fetch(url);
  const json = await res.json();
  const loc = json?.results?.[0]?.geometry?.location;
  if (!loc) return null;

  await admin.from("geocode_cache").upsert({
    address_hash: hash,
    address_text: address,
    lat: loc.lat,
    lng: loc.lng,
    provider: "google",
  });
  return { lat: loc.lat, lng: loc.lng, cached: false };
}

/**
 * Optional accuracy cross-check: if the OCR text contained a Saudi
 * National Address short code (4 letters + 4 digits, e.g. RRRD2929),
 * ask Saudi Post for its coordinates and prefer them when they differ
 * materially from the Google result.
 */
export async function lookupShortCode(code: string): Promise<{ lat: number; lng: number } | null> {
  if (!process.env.SPL_API_KEY) return null;
  try {
    const res = await fetch(
      "https://apina.address.gov.sa/NationalAddress/v3.1/Address/address-fixed?shortaddress=" +
        encodeURIComponent(code) +
        "&format=json&language=en&encode=utf8",
      { headers: { api_key: process.env.SPL_API_KEY } }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const a = json?.Addresses?.[0];
    if (!a?.Latitude || !a?.Longitude) return null;
    return { lat: parseFloat(a.Latitude), lng: parseFloat(a.Longitude) };
  } catch {
    return null; // cross-check is best-effort; never block order intake on it
  }
}

/** Find a Saudi National Address short code in free text, if present. */
export function extractShortCode(text: string): string | null {
  const m = text.toUpperCase().match(/\b[A-Z]{4}\s?\d{4}\b/);
  return m ? m[0].replace(/\s/, "") : null;
}
