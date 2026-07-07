export type FailureReason =
  | "customer_not_available"
  | "wrong_number"
  | "refused_delivery"
  | "incorrect_address"
  | "no_response";

export const FAILURE_REASON_LABELS: Record<FailureReason, string> = {
  customer_not_available: "Customer not available",
  wrong_number: "Wrong number",
  refused_delivery: "Refused delivery",
  incorrect_address: "Incorrect address",
  no_response: "No response",
};

export type StopStatus = "pending" | "delivered" | "failed";

export interface ExtractedOrder {
  recipient_name: string;
  recipient_phone: string;
  address_text: string;
  national_address_code: string | null;
}
