import { fail } from "./errors.ts";

export interface NumberContext {
  locale?: string;
  explicitLocale?: boolean;
  warnings?: string[];
}

const starts = [0x660, 0x6f0, 0x966, 0x9e6, 0xe50, 0xff10];
export function latinDigits(text: string) {
  return text.replace(/[٠-٩۰-۹०-९০-৯๐-๙０-９]/g, char => {
    const code = char.charCodeAt(0);
    return String(code - starts.find(start => start <= code && code < start + 10)!);
  }).replace(/[，．]/g, char => char === "，" ? "," : ".");
}

const separators = new Map<string, string>();
function groupMark(locale: string) {
  let group = separators.get(locale);
  if (group === undefined) {
    group = new Intl.NumberFormat(locale).formatToParts(12345).find(part => part.type === "group")?.value ?? "";
    if (separators.size >= 64) separators.delete(separators.keys().next().value!);
    separators.set(locale, group);
  }
  return group;
}

export function localized(value: unknown, field: string, context: NumberContext): unknown {
  if (typeof value !== "string" || value.length > 32) return value;
  const text = latinDigits(value).replace(/[\u00a0\u202f]/g, " ").replace(/’/g, "'");
  if (/^-?\d+$/.test(text)) return text;
  const sign = text.startsWith("-") ? "-" : "";
  const raw = text.slice(sign.length);
  const marks: string[] = raw.match(/[.,]/g) ?? [];
  let point = "";
  if (raw.includes("٫")) point = "٫";
  else if (marks.length === 1) {
    const mark = marks[0];
    const [left, right] = raw.split(mark);
    if (/^[1-9]\d{0,2}$/.test(left) && /^\d{3}$/.test(right)) {
      const grouped = context.explicitLocale ? groupMark(context.locale ?? "en") === mark : mark === ",";
      if (!context.explicitLocale) {
        const readings = [left + right, left + "." + right];
        if (!grouped) readings.reverse();
        context.warnings?.push(`${field}: ${text} read as ${sign}${readings[0]}. The other reading is ${sign}${readings[1]}. Specify locale to disambiguate.`);
      }
      if (!grouped) point = mark;
    } else point = mark;
  } else if (marks.includes(",") && marks.includes(".")) point = marks[marks.length - 1];

  const [whole, fraction, extra] = point ? raw.split(point) : [raw];
  if (extra !== undefined || (point && !/^\d+$/.test(fraction))) fail("Invalid decimal separator.", field);
  const separator = whole.match(/[^0-9]/)?.[0];
  if (separator) {
    if (!" ,.'٬".includes(separator)) fail("Invalid numeric input.", field);
    const groups = whole.split(separator);
    const western = groups.slice(1).every(part => /^\d{3}$/.test(part));
    const indian = groups.length > 2 && groups[0].length <= 2 &&
      groups.slice(1, -1).every(part => /^\d{2}$/.test(part)) && /^\d{3}$/.test(groups[groups.length - 1]);
    if (!/^[1-9]\d{0,2}$/.test(groups[0]) || (!western && !indian)) fail("Invalid digit grouping.", field);
  }
  return sign + (separator ? whole.split(separator).join("") : whole) + (point ? "." + fraction : "");
}
