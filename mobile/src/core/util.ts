// Small helpers with no knowledge of coffee.
import type { Segment } from "./types.ts";

export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export const oneOf = <T extends string>(v: unknown, ok: readonly T[], d: T): T => ((ok as readonly unknown[]).includes(v) ? (v as T) : d);

/** A finite number inside [lo, hi], or the fallback. Numeric strings count. */
export function num<D>(v: unknown, lo: number, hi: number, d: D, int = true): number | D {
  if (typeof v === "string" && v.trim() !== "") v = +v;
  if (typeof v !== "number" || !Number.isFinite(v)) return d;
  const c = Math.min(hi, Math.max(lo, v));
  return int ? Math.round(c) : c;
}

export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
/** "an Apprentice", "a Latte" */
export const aAn = (w: string): string => `${/^[AEIOU]/i.test(w) ? "an" : "a"} ${w}`;

/** Splits text on **bold** markers, for step text. */
export function parseBold(text: string): Segment[] {
  const out: Segment[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let at = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index), bold: false });
    out.push({ text: m[1], bold: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), bold: false });
  return out;
}
/** The same text without the markers, for screen readers and speech. */
export const plainText = (text: string): string => parseBold(text).map(s => s.text).join("");

/** Seconds as m:ss */
export const formatTimer = (s: number): string => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

/* ---------- Dates, by hand: Hermes may have no locale data ---------- */
const two = (n: number): string => String(n).padStart(2, "0");
/** The local calendar day as YYYY-MM-DD. */
export function dayKey(t: number | Date): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Today", "Yesterday" or "Tue, Dec 30" */
export function whenText(t: number, now: number = Date.now()): string {
  const d = new Date(t), y = new Date(now);
  y.setDate(y.getDate() - 1);
  return dayKey(t) === dayKey(now) ? "Today" : dayKey(t) === dayKey(y) ? "Yesterday" : `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/* ---------- Base64 of UTF-8 text: the same bytes as btoa/atob, which Hermes may lack ---------- */
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function toBase64(text: string): string {
  const bytes: number[] = [];
  const enc = encodeURIComponent(text); // UTF-8, with every special byte as %XX
  for (let i = 0; i < enc.length; i++) {
    if (enc[i] === "%") { bytes.push(parseInt(enc.slice(i + 1, i + 3), 16)); i += 2; }
    else bytes.push(enc.charCodeAt(i));
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const left = bytes.length - i, v = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += B64[v >> 18] + B64[(v >> 12) & 63] + (left > 1 ? B64[(v >> 6) & 63] : "=") + (left > 2 ? B64[v & 63] : "=");
  }
  return out;
}

/** Throws on anything atob, or a strict UTF-8 decoder, would refuse. */
export function fromBase64(code: string): string {
  const s = code.length % 4 === 0 ? code.replace(/={1,2}$/, "") : code;
  if (s.length % 4 === 1) throw new Error("Bad base64 length");
  let out = "", buf = 0, bits = 0;
  for (const c of s) {
    const v = B64.indexOf(c);
    if (v < 0) throw new Error("Bad base64 character");
    buf = ((buf << 6) | v) & 0xffff;
    bits += 6;
    if (bits >= 8) { bits -= 8; const byte = (buf >> bits) & 255; out += "%" + (byte < 16 ? "0" : "") + byte.toString(16); }
  }
  return decodeURIComponent(out);
}
