import type { Prisma } from "@prisma/client";

/**
 * Normalizes an arbitrary object (a Webflow API payload) into a plain JSON
 * value safe to hand to Prisma's Json columns — strips `undefined`
 * properties (optional fields on our API types) and anything
 * non-JSON-serializable, since `undefined` isn't valid JSON and Prisma's
 * `InputJsonValue` type rejects it structurally.
 */
export function toJsonInput(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value ?? {})) as Prisma.InputJsonValue;
}
