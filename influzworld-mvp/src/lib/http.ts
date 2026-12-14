// src/lib/http.ts -- every endpoint returns this exact envelope
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type Meta = { page: number; limit: number; total: number };
export type ApiOk<T> = { ok: true; data: T; meta?: Meta };
export type ApiErr = {
  ok: false;
  error: { code: string; message: string; fields?: Record<string, string[]> };
};

export const ok = <T,>(data: T, meta?: Meta, status = 200) =>
  NextResponse.json<ApiOk<T>>({ ok: true, data, meta }, { status });

export const fail = (
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>,
) => NextResponse.json<ApiErr>({ ok: false, error: { code, message, fields } }, { status });

export class HttpError extends Error {
  constructor(public status: number, public code: number, message: string) {
    super(message);
  }
}

type Handler = (req: Request, ctx: unknown) => Promise<Response>;
export const handle = (fn: Handler): Handler => async (req, ctx) => {
  try {
    return await fn(req, ctx);
  } catch (e) {
    if (e instanceof ZodError)
      return fail(
        400,
        "VALIDATION",
        "Invalid request",
        e.flatten().fieldErrors as Record<string, string[]>,
      );
    if (e instanceof HttpError) return fail(e.status, e.code as unknown as string, e.message);
    console.error(e);
    return fail(500, "INTERNAL", "Something went wrong");
  }
};