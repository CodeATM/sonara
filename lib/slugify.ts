/**
 * Converts a human-friendly name into a kebab-case URL slug, matching the
 * backend collection-name contract: lowercase letters, digits and single
 * hyphens, starting and ending with an alphanumeric character
 * (`^[a-z0-9]+(?:-[a-z0-9]+)*$`).
 */
export function slugify(input: string): string {
  const slug = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug;
}
