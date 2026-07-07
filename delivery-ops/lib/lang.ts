import { cookies } from "next/headers";
import { LANG_COOKIE, DEFAULT_LANG, type Lang } from "./i18n";

/** Call only from Server Components / Route Handlers. */
export function getLang(): Lang {
  const value = cookies().get(LANG_COOKIE)?.value;
  return value === "en" || value === "ar" ? value : DEFAULT_LANG;
}
