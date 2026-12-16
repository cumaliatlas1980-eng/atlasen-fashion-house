import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { storeDesignerImage } from "../../../lib/designer-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const attempts = new Map<string, { count: number; resetAt: number }>();

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = (request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || new URL(request.url).host).toLowerCase();
  if (!origin) return request.headers.get("sec-fetch-site") === "same-origin";
  try { return new URL(origin).host.toLowerCase() === host; } catch { return false; }
}
function allowUpload(request: NextRequest) {
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const key = createHash("sha256").update(ip).digest("hex");
  const now = Date.now();
  for (const [stored, record] of attempts) if (record.resetAt <= now) attempts.delete(stored);
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (current.count >= 15) return false;
  current.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Güvenlik kontrolü başarısız." }, { status: 403 });
  if (!allowUpload(request)) return NextResponse.json({ error: "Çok fazla görsel yükleme denemesi." }, { status: 429 });
  if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("multipart/form-data")) {
    return NextResponse.json({ error: "Görsel multipart/form-data olarak gönderilmeli." }, { status: 415 });
  }
  if (Number(request.headers.get("content-length") || 0) > 3_300_000) {
    return NextResponse.json({ error: "Her görsel en fazla 3 MB olabilir." }, { status: 413 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Görsel dosyası bulunamadı." }, { status: 400 });
    if (file.size > 3 * 1024 * 1024) return NextResponse.json({ error: "Her görsel en fazla 3 MB olabilir." }, { status: 413 });
    const asset = await storeDesignerImage(file);
    return NextResponse.json({ ok: true, asset }, {
      status: 201,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const invalid = message.includes("3 MB") || message.includes("JPEG") || message.includes("do not match");
    return NextResponse.json(
      { error: invalid ? message : "Özel görsel depolaması şu anda kullanılamıyor." },
      { status: invalid ? 400 : 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } }
    );
  }
}
