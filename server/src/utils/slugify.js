import crypto from "crypto";

export const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

/** Appends a short random suffix to avoid slug collisions. */
export const uniqueSlug = (text) => {
  const base = slugify(text) || "org";
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base}-${suffix}`;
};
