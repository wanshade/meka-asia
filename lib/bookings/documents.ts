import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export type BookingDocumentKind = "ktp" | "kk";

const maxDocumentBytes = 5 * 1024 * 1024;
const extensionByMimeType: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

let s3Client: S3Client | undefined;

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for booking document storage.`);
  return value;
}

function getS3Client(): S3Client {
  s3Client ??= new S3Client({
    endpoint: requiredEnv("S3_ENDPOINT"),
    region: requiredEnv("S3_REGION"),
    credentials: {
      accessKeyId: requiredEnv("S3_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("S3_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
  });
  return s3Client;
}

export function validateBookingDocument(file: File): string | null {
  if (!extensionByMimeType[file.type]) return "Dokumen harus berupa JPG, PNG, atau PDF.";
  if (file.size > maxDocumentBytes) return "Ukuran dokumen maksimal 5 MiB.";
  return null;
}

function documentKey(bookingId: string, kind: BookingDocumentKind, file: File): string {
  const extension = extensionByMimeType[file.type];
  if (!extension) throw new Error("Unsupported booking document type.");
  return `bookings/${bookingId}/${kind}.${extension}`;
}

export async function uploadBookingDocument(input: {
  bookingId: string;
  kind: BookingDocumentKind;
  file: File;
}): Promise<string> {
  const error = validateBookingDocument(input.file);
  if (error) throw new Error(error);

  const key = documentKey(input.bookingId, input.kind, input.file);
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: requiredEnv("S3_BUCKET"),
      Key: key,
      Body: Buffer.from(await input.file.arrayBuffer()),
      ContentType: input.file.type,
    }),
  );
  return key;
}

export async function getBookingDocumentUrl(key: string): Promise<string> {
  return getSignedUrl(getS3Client(), new GetObjectCommand({ Bucket: requiredEnv("S3_BUCKET"), Key: key }), { expiresIn: 60 * 10 });
}
