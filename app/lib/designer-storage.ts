import "server-only";
import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const imageTypes = new Map([
  ["image/jpeg", { extension: "jpg", valid: (bytes: Buffer) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff }],
  ["image/png", { extension: "png", valid: (bytes: Buffer) => bytes.length >= 8 && bytes.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])) }],
  ["image/webp", { extension: "webp", valid: (bytes: Buffer) => bytes.length >= 12 && bytes.toString("ascii",0,4) === "RIFF" && bytes.toString("ascii",8,12) === "WEBP" }]
]);

function bucketName() {
  const value = process.env.NEON_STORAGE_BUCKET?.trim();
  if (!value) throw new Error("Neon storage bucket is not configured.");
  return value;
}

let s3Client: S3Client | undefined;
function storageClient() {
  if (s3Client) return s3Client;
  const endpoint = process.env.NEON_STORAGE_ENDPOINT?.trim();
  const region = process.env.NEON_STORAGE_REGION?.trim();
  const accessKeyId = process.env.NEON_STORAGE_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.NEON_STORAGE_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    throw new Error("Private image storage credentials are not configured.");
  }
  s3Client = new S3Client({
    endpoint, region, forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey }
  });
  return s3Client;
}

export async function storeDesignerImage(file: File) {
  const rule = imageTypes.get(file.type.toLowerCase());
  if (!rule) throw new Error("Only JPEG, PNG and WebP images are allowed.");
  if (file.size < 1 || file.size > MAX_IMAGE_BYTES) throw new Error("Each image must be 3 MB or smaller.");

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length !== file.size || !rule.valid(bytes)) throw new Error("The uploaded bytes do not match the declared image type.");

  const objectKey = "incoming/" + randomUUID() + "." + rule.extension;
  await storageClient().send(new PutObjectCommand({
    Bucket: bucketName(),
    Key: objectKey,
    Body: bytes,
    ContentLength: bytes.length,
    ContentType: file.type.toLowerCase(),
    CacheControl: "private, no-store",
    Metadata: { purpose: "designer-submission" }
  }));

  return { objectKey, contentType: file.type.toLowerCase(), size: bytes.length };
}

export async function verifyDesignerImageObject(objectKey: string) {
  if (!/^incoming\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(objectKey)) throw new Error("Invalid private image key.");
  const result = await storageClient().send(new HeadObjectCommand({
    Bucket: bucketName(),
    Key: objectKey
  }));
  const size = result.ContentLength ?? 0;
  const contentType = result.ContentType ?? "";
  if (size < 1 || size > MAX_IMAGE_BYTES || !imageTypes.has(contentType)) throw new Error("Stored image did not pass validation.");
  return { objectKey, contentType, size };
}

export async function deleteDesignerImageObject(objectKey: string) {
  if (!/^incoming\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(objectKey)) return;
  await storageClient().send(new DeleteObjectCommand({ Bucket: bucketName(), Key: objectKey }));
}
