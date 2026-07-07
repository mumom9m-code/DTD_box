import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * POST { business_name, full_name, email, password }
 * Self-serve owner signup: creates auth user + business + owner profile
 * atomically enough for MVP (cleans up on partial failure).
 */
export async function POST(req: NextRequest) {
  const { business_name, full_name, email, password } = await req.json();
  if (!business_name || !full_name || !email || !password) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const admin = supabaseAdmin();

  const { data: created, error: uErr } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
  });
  if (uErr) return NextResponse.json({ error: uErr.message }, { status: 400 });

  const { data: biz, error: bErr } = await admin
    .from("businesses").insert({ name: business_name }).select().single();
  if (bErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: bErr.message }, { status: 500 });
  }

  const { error: pErr } = await admin.from("profiles").insert({
    id: created.user.id,
    business_id: biz.id,
    role: "owner",
    full_name,
  });
  if (pErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    await admin.from("businesses").delete().eq("id", biz.id);
    return NextResponse.json({ error: pErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
