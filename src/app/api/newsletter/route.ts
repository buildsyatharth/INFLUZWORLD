// src/app/api/newsletter/route.ts
// Newsletter subscription endpoint.
// Validates the email, rejects duplicates, and appends the address to
// src/data/subscribers.json (gitignored).
import { handle, ok, fail } from "@/lib/http";
import { z } from "zod";
import fs from "node:fs/promises";
import path from "node:path";

const SUBSCRIBERS_FILE = path.join(process.cwd(), "src/data/subscribers.json");

const BodySchema = z.object({
  email: z.string().email("Enter a valid email address."),
});

async function readSubscribers(): Promise<string[]> {
  try {
    const raw = await fs.readFile(SUBSCRIBERS_FILE, "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter((e) => typeof e === "string") : [];
  } catch {
    return [];
  }
}

export const POST = handle(async (req) => {
  const { email } = BodySchema.parse(await req.json());
  const normalized = email.trim().toLowerCase();

  const subscribers = await readSubscribers();
  if (subscribers.includes(normalized)) {
    return fail(409, "DUPLICATE", "This email is already subscribed.");
  }

  subscribers.push(normalized);
  await fs.mkdir(path.dirname(SUBSCRIBERS_FILE), { recursive: true });
  await fs.writeFile(
    SUBSCRIBERS_FILE,
    JSON.stringify(subscribers, null, 2) + "\n",
    "utf8",
  );

  return ok({ email: normalized, subscribed: true }, undefined, 201);
});
