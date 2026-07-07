import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { ocrDocument } from "@/lib/ocr";
import { geocodeAddress, lookupShortCode } from "@/lib/geocode";

export const maxDuration = 60; // OCR + geocode can take a while

/**
 * POST multipart/form-data { file }
 * Stores the file, runs OCR, geocodes the extracted address, and creates
 * an order in `pending_review`. The client then shows the editable review
 * form; nothing reaches a driver until the owner confirms.
 */
export async function POST(req: NextRequest) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles").select("business_id, role").eq("id", user.id).single();
  if (profile?.role !== "owner") {
    return NextResponse.json({ error: "Owners only" }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "File is larger than 15 MB" }, { status: 400 });
  }

  // 1. Store the source document (RLS: path starts with business_id)
  const path = `${profile.business_id}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
  const { error: upErr } = await supabase.storage
    .from("order-uploads")
    .upload(path, file, { contentType: file.type });
  if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

  // 2. OCR
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  let extracted, raw;
  try {
    ({ extracted, raw } = await ocrDocument(base64, file.name));
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "OCR failed" },
      { status: 502 }
    );
  }

  // 3. Geocode (best effort — owner can fix the address in review)
  let lat: number | null = null;
  let lng: number | null = null;
  if (extracted.address_text) {
    const geo = await geocodeAddress(extracted.address_text);
    if (geo) ({ lat, lng } = geo);
  }
  // Saudi National Address short code cross-check (higher accuracy when present)
  if (extracted.national_address_code) {
    const spl = await lookupShortCode(extracted.national_address_code);
    if (spl) ({ lat, lng } = spl);
  }

  // 4. Create the order in pending_review — never auto-confirmed
  const { data: order, error: insErr } = await supabase
    .from("orders")
    .insert({
      business_id: profile.business_id,
      source_file_path: path,
      recipient_name: extracted.recipient_name,
      recipient_phone: extracted.recipient_phone,
      address_text: extracted.address_text,
      national_address_code: extracted.national_address_code,
      lat, lng,
      status: "pending_review",
      ocr_raw: raw,
    })
    .select()
    .single();
  if (insErr) return NextResponse.json({ error: insErr.message }, { status: 500 });

  return NextResponse.json({ order });
}
