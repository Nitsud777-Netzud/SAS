import { NextResponse } from "next/server";

const DEFAULT_VOLUNTEER_INBOX = "studentsagainstsurveillance1@gmail.com";
const DEFAULT_SITE_ORIGIN = "https://sas-ashen.vercel.app";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ZIP_PATTERN = /^\d{5}(?:-\d{4})?$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/;
const INTEREST_OPTIONS = ["Research", "Design & media", "Community outreach", "Writing", "Other"];
const AVAILABILITY_OPTIONS = [
  "A few hours when I can",
  "A few hours each month",
  "Regularly each week",
  "For a specific project",
  "Not sure yet",
];
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 10;
const deliveryAttempts = new Map<string, { count: number; resetAt: number }>();

type VolunteerPayload = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  zipCode: string;
  interests: string[];
  skills: string;
  availability: string;
  motivation: string;
};

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isValidBirthDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return false;
  const today = new Date().toISOString().slice(0, 10);
  return value <= today && value >= "1900-01-01";
}

function parsePayload(body: unknown): { data?: VolunteerPayload; error?: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request." };
  }
  const record = body as Record<string, unknown>;
  const name = text(record.name, 120);
  const email = text(record.email, 254);
  const phone = text(record.phone, 30);
  const birthDate = text(record.birthDate, 10);
  const zipCode = text(record.zipCode, 10);
  const skills = text(record.skills, 400);
  const availability = text(record.availability, 80);
  const motivation = text(record.motivation, 600);
  const rawInterests = Array.isArray(record.interests) ? record.interests : [];
  const interests = [...new Set(rawInterests.filter((item): item is string => typeof item === "string" && INTEREST_OPTIONS.includes(item)))];
  const phoneLength = phone.replace(/\D/g, "").length;

  if (name.length < 2 || CONTROL_CHARACTERS.test(name)) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (!EMAIL_PATTERN.test(email)) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (CONTROL_CHARACTERS.test(phone) || phoneLength < 7 || phoneLength > 15) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (!isValidBirthDate(birthDate)) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (!ZIP_PATTERN.test(zipCode)) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (interests.length === 0) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (!skills) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (!AVAILABILITY_OPTIONS.includes(availability)) return { error: "Some answers are missing or invalid. Go back and check each step." };
  if (!motivation) return { error: "Some answers are missing or invalid. Go back and check each step." };

  return { data: { name, email, phone, birthDate, zipCode, interests, skills, availability, motivation } };
}

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(key: string) {
  const now = Date.now();
  if (deliveryAttempts.size > 2000) {
    for (const [entryKey, entry] of deliveryAttempts) {
      if (entry.resetAt <= now) deliveryAttempts.delete(entryKey);
    }
  }
  const record = deliveryAttempts.get(key);
  if (!record || record.resetAt <= now) {
    deliveryAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  record.count += 1;
  return record.count > RATE_LIMIT_MAX;
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 415 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 413 });
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const record = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  if (typeof record.website === "string" && record.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const inbox = process.env.VOLUNTEER_INBOX?.trim() || DEFAULT_VOLUNTEER_INBOX;
  if (isRateLimited(clientKey(request))) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Please wait a few minutes and try again, or email your answers instead.", fallbackEmail: inbox }, { status: 429 });
  }

  const parsed = parsePayload(body);
  if (!parsed.data) {
    return NextResponse.json({ ok: false, error: parsed.error ?? "Invalid request." }, { status: 400 });
  }
  const data = parsed.data;

  const origin = (process.env.VOLUNTEER_FORM_ORIGIN?.trim() || DEFAULT_SITE_ORIGIN).replace(/\/$/, "");
  const endpoint = process.env.VOLUNTEER_FORM_ENDPOINT?.trim() || `https://formsubmit.co/ajax/${encodeURIComponent(inbox)}`;
  const emailPayload = {
    _subject: `Volunteer interest from ${data.name}`,
    _template: "table",
    _captcha: "false",
    _replyto: data.email,
    Name: data.name,
    Email: data.email,
    Phone: data.phone,
    "Date of birth": data.birthDate,
    "ZIP code": data.zipCode,
    "Areas of interest": data.interests.join(", "),
    "Skills and experience": data.skills,
    Availability: data.availability,
    Motivation: data.motivation,
  };

  let delivered = false;
  let debugInfo: Record<string, unknown> | undefined;
  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Accept-Language": "en-US,en;q=0.9",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Origin: origin,
        Referer: `${origin}/volunteer`,
      },
      body: JSON.stringify(emailPayload),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    const rawText = await upstream.text();
    let result: { success?: unknown; message?: unknown } | null = null;
    try {
      result = JSON.parse(rawText) as { success?: unknown; message?: unknown };
    } catch {
      result = null;
    }
    delivered = upstream.ok && (result?.success === true || result?.success === "true");
    if (!delivered) {
      debugInfo = {
        status: upstream.status,
        contentType: upstream.headers.get("content-type"),
        message: typeof result?.message === "string" ? result.message : rawText.slice(0, 300),
        endpoint,
        origin,
      };
      console.error("Volunteer delivery failed:", upstream.status, typeof result?.message === "string" ? result.message : rawText.slice(0, 300));
    }
  } catch (error) {
    debugInfo = { error: error instanceof Error ? error.message : "Unknown error", endpoint, origin };
    console.error("Volunteer delivery error:", error instanceof Error ? error.message : "Unknown error");
  }

  if (!delivered) {
    return NextResponse.json(
      {
        ok: false,
        error: "We could not send your answers right now. Please try again, or email your answers instead.",
        fallbackEmail: inbox,
        debug: debugInfo,
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
