import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "REQUEST_NOT_FOUND"
  | "QUOTE_EXPIRED"
  | "SLOT_NOT_AVAILABLE"
  | "TECHNICIAN_NOT_ELIGIBLE"
  | "CHANGE_ORDER_ALREADY_APPROVED"
  | "ATTACHMENT_MISSING"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "INTERNAL_ERROR";

export function createRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function ok<T extends Record<string, unknown>>(requestId: string, data: T, status = 200) {
  return NextResponse.json({ requestId, ...data }, { status });
}

export function fail(
  requestId: string,
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: Record<string, unknown>,
) {
  return NextResponse.json(
    {
      requestId,
      error: {
        code,
        message,
        details: details ?? {},
      },
    },
    { status },
  );
}

export function failValidation(requestId: string, message: string, zodError: ZodError) {
  return fail(requestId, 400, "VALIDATION_ERROR", message, {
    issues: zodError.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    })),
  });
}

