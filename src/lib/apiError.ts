import type { ApiErrorPayload, FieldError } from "@/types/api";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractErrorPayload(error: unknown): ApiErrorPayload | null {
  if (!isRecord(error) || !isRecord(error.data)) {
    return null;
  }

  const data = error.data;
  if (typeof data.message === "string" && data.success === false) {
    return data as unknown as ApiErrorPayload;
  }

  return null;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  const payload = extractErrorPayload(error);
  if (payload) {
    return payload.message;
  }

  if (isRecord(error) && typeof error.message === "string") {
    return error.message;
  }

  return fallback;
}

export function getApiFieldErrors(error: unknown): Record<string, string> {
  const payload = extractErrorPayload(error);
  if (!payload?.errors) {
    return {};
  }

  return payload.errors.reduce<Record<string, string>>(
    (acc, item: FieldError) => {
      acc[item.field] = item.message;
      return acc;
    },
    {}
  );
}
