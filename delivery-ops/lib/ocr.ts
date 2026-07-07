import type { ExtractedOrder } from "./types";
import { extractShortCode } from "./geocode";

/**
 * Send a waybill/invoice (image or PDF) to Veryfi and map the response
 * to the three fields we care about. IMPORTANT PRODUCT RULE: the result
 * of this function is a *suggestion* — it must always be shown to the
 * business owner in an editable form before the order can be confirmed.
 * Arabic documents in particular will have extraction errors.
 */
export async function ocrDocument(
  fileBase64: string,
  fileName: string
): Promise<{ extracted: ExtractedOrder; raw: unknown }> {
  const res = await fetch("https://api.veryfi.com/api/v8/partner/documents", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Client-Id": process.env.VERYFI_CLIENT_ID!,
      Authorization: `apikey ${process.env.VERYFI_USERNAME}:${process.env.VERYFI_API_KEY}`,
    },
    body: JSON.stringify({ file_name: fileName, file_data: fileBase64 }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OCR failed (${res.status}): ${body.slice(0, 300)}`);
  }
  const raw = await res.json();

  // Veryfi field mapping — ship_to covers most waybills; fall back to
  // bill_to, then raw text. Everything is user-editable downstream.
  const shipTo = raw.ship_to ?? {};
  const billTo = raw.bill_to ?? {};
  const fullText: string = raw.ocr_text ?? "";

  const extracted: ExtractedOrder = {
    recipient_name: shipTo.name || billTo.name || "",
    recipient_phone: raw.customer_phone || billTo.phone_number || firstPhone(fullText) || "",
    address_text: shipTo.address || billTo.address || "",
    national_address_code: extractShortCode(fullText),
  };
  return { extracted, raw };
}

/** Grab the first Saudi-looking phone number from raw OCR text. */
function firstPhone(text: string): string | null {
  const m = text.match(/(\+?9665\d{8}|05\d{8})/);
  return m ? m[0] : null;
}
