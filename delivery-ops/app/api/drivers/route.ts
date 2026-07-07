import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * POST { full_name, phone, email, password }
 * Creates a driver login inside the owner's business. Uses the service
 * role because creating auth users requires admin rights; the caller's
 * owner role and business are verified first.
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

  const { full_name, phone, email, password } = await req.json();
  if (!full_name || !email || !password) {
    return NextResponse.json({ error: "full_name, email and password are required" }, { status: 400 });
  }

  const admin = supabaseAdmin();
  const { data: created, error: aErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // drivers don't need to verify email — owner vouches
  });
  if (aErr) return NextResponse.json({ error: aErr.message }, { status: 400 });

  const { error: pErr } = await admin.from("profiles").insert({
    id: created.user.id,
    business_id: profile.business_id,
    role: "driver",
    full_name,
    phone,
  });
  if (pErr) {
    await admin.auth.admin.deleteUser(created.user.id); // don't leave orphans
    return NextResponse.json({ error: pErr.message }, { status: 500 });
  }

  return NextResponse.json({ driver_id: created.user.id });
}
