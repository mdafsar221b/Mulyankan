import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(code: string, message: string, status = 400, fields?: Record<string, string[] | undefined>) {
  return NextResponse.json({ success: false, error: { code, message, fields } }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("VALIDATION_ERROR", "Please check the entered information.", 422, error.flatten().fieldErrors);
  }
  if (error instanceof Error && error.message === "NOT_FOUND") {
    return fail("NOT_FOUND", "Record not found.", 404);
  }
  console.error(error);
  return fail("SERVER_ERROR", "Something went wrong while saving your data.", 500);
}
