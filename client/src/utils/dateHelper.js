import { format } from "date-fns";
import { ar } from "date-fns/locale";

export function formatArabicDate(date) {
  return format(new Date(date), "EEEE - hh:mm a", {
    locale: ar,
  });
}
