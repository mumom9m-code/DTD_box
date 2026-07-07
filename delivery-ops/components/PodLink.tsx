"use client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "./LangProvider";

export default function PodLink({ path }: { path: string }) {
  const tr = useT();
  async function open() {
    const supabase = supabaseBrowser();
    const { data } = await supabase.storage
      .from("proof-of-delivery")
      .createSignedUrl(path, 60 * 10);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  }
  return (
    <button className="underline" onClick={open}>{tr("proofPhoto")}</button>
  );
}
