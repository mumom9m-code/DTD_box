import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { geocodeAddress } from "@/lib/geocode";

export async function POST(req: NextRequest) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { address } = await req.json();
  if (!address) return NextResponse.json({ error: "address is required" }, { status: 400 });
  const geo = await geocodeAddress(address);
  if (!geo) return NextResponse.json({ error: "Address not found" }, { status: 404 });
  return NextResponse.json(geo);
}
