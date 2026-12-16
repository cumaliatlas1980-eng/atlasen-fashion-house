import { createHash, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const rateLimitWindow = 10 * 60 * 1000;
const rateLimitMax = 6;
const rateLimits = new Map<string, { count: number; resetAt: number }>();
const rightsVersion = "ATLASEN-DESIGN-SUBMISSION-0.1";

type Input = {
  designerName?: unknown; email?: unknown; phone?: unknown; category?: unknown;
  title?: unknown; description?: unknown; references?: unknown; proposedRetailTry?: unknown;
  rightsAccepted?: unknown; originalWorkConfirmed?: unknown; website?: unknown;
};

function textValue(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}

function hostOf(request: NextRequest): string {
  return (request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
    || request.headers.get("host")
    || new URL(request.url).host).toLowerCase();
}

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") === "same-origin";
  try { return new URL(origin).host.toLowerCase() === hostOf(request); }
  catch { return false; }
}

function allowRate(request: NextRequest): boolean {
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const key = createHash("sha256").update(ip).digest("hex");
  const now = Date.now();
  for (const [item, data] of rateLimits) if (data.resetAt <= now) rateLimits.delete(item);
  const current = rateLimits.get(key);
  if (!current || current.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + rateLimitWindow });
    return true;
  }
  if (current.count >= rateLimitMax) return false;
  current.count += 1;
  return true;
}

function qualityPrecheck(description: string, referenceCount: number) {
  const words = description.split(/\s+/).filter(Boolean);
  const uniqueRatio = words.length ? new Set(words.map((word) => word.toLocaleLowerCase("tr-TR"))).size / words.length : 0;
  if (words.length < 18 || referenceCount === 0) {
    return {
      status: "needs_information",
      notes: "Otomatik format kontrolü: açıklama veya görsel referansı eksik. AI modeli bağlı değil; insan incelemesi bekleniyor."
    };
  }
  if (uniqueRatio < 0.2 || /(free money|casino|crypto pump|buy followers)/i.test(description)) {
    return {
      status: "flagged",
      notes: "Kural tabanlı spam/tekrar kontrolü başvuruyu işaretledi. AI modeli bağlı değil; insan incelemesi zorunlu."
    };
  }
  return {
    status: "pending",
    notes: "Format ve minimum açıklama kontrolü tamamlandı. AI modeli henüz bağlı değil; insan incelemesi zorunlu."
  };
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Güvenlik kontrolü başarısız." }, { status: 403 });
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > 24000) return NextResponse.json({ error: "Başvuru verisi çok büyük." }, { status: 413 });
  if (!allowRate(request)) return NextResponse.json({ error: "Çok fazla başvuru denemesi. Bir süre sonra tekrar dene." }, { status: 429 });

  const contentType = request.headers.get("content-type")?.toLowerCase() || "";
  if (!contentType.startsWith("application/json")) {
    return NextResponse.json({ error: "Başvuru JSON formatında gönderilmeli." }, { status: 415 });
  }

  let body: Input;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error("Missing request body.");
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      totalBytes += part.value.byteLength;
      if (totalBytes > 24000) {
        await reader.cancel();
        throw new RangeError("Request body too large.");
      }
      chunks.push(part.value);
    }
    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected a JSON object.");
    }
    body = parsed as Input;
  } catch (error) {
    if (error instanceof RangeError) {
      return NextResponse.json({ error: "Başvuru verisi çok büyük." }, { status: 413 });
    }
    return NextResponse.json({ error: "Geçersiz başvuru verisi." }, { status: 400 });
  }

  if (textValue(body.website, 200)) {
    return NextResponse.json({ ok: true, message: "Başvuru alındı." }, { status: 202 });
  }

  const designerName = textValue(body.designerName, 100) || null;
  const email = textValue(body.email, 320).toLowerCase();
  const phone = textValue(body.phone, 32) || null;
  const category = textValue(body.category, 24);
  const title = textValue(body.title, 140);
  const description = textValue(body.description, 5000);
  const categories = new Set(["women", "men", "unisex", "accessories", "lifestyle"]);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Geçerli bir e-posta adresi gir." }, { status: 400 });
  }
  if (!categories.has(category)) return NextResponse.json({ error: "Tasarım kategorisi geçersiz." }, { status: 400 });
  if (title.length < 5) return NextResponse.json({ error: "Tasarım adı en az 5 karakter olmalı." }, { status: 400 });
  if (description.length < 80) return NextResponse.json({ error: "Tasarım açıklaması en az 80 karakter olmalı." }, { status: 400 });
  if (body.rightsAccepted !== true || body.originalWorkConfirmed !== true) {
    return NextResponse.json({ error: "Orijinallik beyanı ve sınırlı değerlendirme izni zorunlu." }, { status: 400 });
  }

  const rawReferences = Array.isArray(body.references) ? body.references : [];
  if (rawReferences.length > 5) return NextResponse.json({ error: "En fazla 5 görsel referans bağlantısı ekleyebilirsin." }, { status: 400 });
  const references: { url: string; kind: "reference_url" }[] = [];
  for (const raw of rawReferences) {
    const value = textValue(raw, 1200);
    if (!value) continue;
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
        return NextResponse.json({ error: "Görsel referansları güvenli HTTPS bağlantısı olmalı." }, { status: 400 });
      }
      references.push({ url: parsed.toString(), kind: "reference_url" });
    } catch {
      return NextResponse.json({ error: "Bir görsel bağlantısı geçersiz." }, { status: 400 });
    }
  }

  let proposedRetailMinor: number | null = null;
  if (body.proposedRetailTry !== undefined && body.proposedRetailTry !== null && body.proposedRetailTry !== "") {
    const price = Number(body.proposedRetailTry);
    if (!Number.isFinite(price) || price < 0 || price > 10000000) {
      return NextResponse.json({ error: "Önerilen fiyat geçerli bir aralıkta olmalı." }, { status: 400 });
    }
    proposedRetailMinor = Math.round(price * 100);
  }

  const databaseUrl = process.env.DESIGN_SUBMISSION_DATABASE_URL?.trim();
  if (!databaseUrl) return NextResponse.json({ error: "Başvuru sistemi henüz yapılandırılmadı." }, { status: 503 });

  const screening = qualityPrecheck(description, references.length);
  const submissionCode = "DS-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + randomUUID().slice(0, 8).toUpperCase();
  const sql = neon(databaseUrl);

  try {
    const rows = await sql`
      INSERT INTO public.designer_submissions (
        submission_code, designer_name, contact_email, contact_phone, title, description,
        category, reference_assets, ai_screening_status, ai_screening_score, ai_screening_notes,
        human_review_status, rights_agreement_version, rights_agreement_accepted_at,
        proposed_retail_minor, currency
      ) VALUES (
        ${submissionCode}, ${designerName}, ${email}, ${phone}, ${title}, ${description},
        ${category}::public.merchandise_category, ${JSON.stringify(references)}::jsonb,
        ${screening.status}, NULL, ${screening.notes}, 'submitted'::public.submission_status,
        ${rightsVersion}, now(), ${proposedRetailMinor}, 'TRY'
      )
      RETURNING id, submission_code, created_at, human_review_status::text AS review_status, ai_screening_status
    `;

    const saved = rows[0] as {
      id: string; submission_code: string; created_at: string;
      review_status: string; ai_screening_status: string;
    } | undefined;

    if (!saved) throw new Error("Submission insert returned no record.");

    return NextResponse.json({
      ok: true,
      submissionCode: saved.submission_code,
      screeningStatus: saved.ai_screening_status,
      message: saved.ai_screening_status === "needs_information"
        ? "Başvurun alındı; görsel referansı veya daha ayrıntılı bilgiyle desteklenmesi gerekiyor."
        : "Başvurun alındı. İnsan değerlendirmesi için sıraya eklendi."
    }, {
      status: 201,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
    });
  } catch {
    return NextResponse.json({ error: "Başvuru şu anda kaydedilemedi. Lütfen tekrar dene." }, { status: 503 });
  }
}
