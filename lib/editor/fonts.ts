/**
 * Font-family options for the rich-text editors.
 *
 * Each `value` is a CSS `font-family` stack. The stack is stored verbatim on
 * the `textStyle` mark (rendered as an inline `style` on a `<span>`), so it
 * round-trips through the article's HTML projection without any webfont
 * loading — a family the reader hasn't installed falls back through the stack.
 */
export interface FontFamilyOption {
  label: string;
  /** CSS font-family value ("" = no override, inherit the editor default). */
  value: string;
}

export const FONT_FAMILY_OPTIONS: FontFamilyOption[] = [
  { label: "Default", value: "" },
  { label: "Inter", value: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" },
  { label: "System UI", value: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Helvetica", value: "Helvetica, Arial, sans-serif" },
  { label: "Roboto", value: "Roboto, 'Segoe UI', Helvetica, Arial, sans-serif" },
  { label: "Open Sans", value: "'Open Sans', 'Segoe UI', Helvetica, Arial, sans-serif" },
  { label: "Lato", value: "Lato, 'Segoe UI', Helvetica, Arial, sans-serif" },
  { label: "Montserrat", value: "Montserrat, 'Segoe UI', Arial, sans-serif" },
  { label: "Poppins", value: "Poppins, 'Segoe UI', Arial, sans-serif" },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
  { label: "Tahoma", value: "Tahoma, Geneva, Verdana, sans-serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', 'Lucida Grande', sans-serif" },
  { label: "Georgia", value: "Georgia, 'Times New Roman', serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Merriweather", value: "Merriweather, Georgia, 'Times New Roman', serif" },
  { label: "Playfair Display", value: "'Playfair Display', Georgia, serif" },
  { label: "Garamond", value: "Garamond, 'Times New Roman', serif" },
  { label: "Palatino", value: "Palatino, 'Book Antiqua', Georgia, serif" },
  { label: "Baskerville", value: "Baskerville, 'Times New Roman', serif" },
  { label: "Courier", value: "'Courier New', Courier, monospace" },
  { label: "Monaco", value: "Monaco, Menlo, Consolas, monospace" },
  { label: "Consolas", value: "Consolas, 'Courier New', monospace" },
  { label: "Comic Sans MS", value: "'Comic Sans MS', 'Comic Sans', cursive" },
  { label: "Brush Script MT", value: "'Brush Script MT', 'Snell Roundhand', cursive" },
];

/** Label for the active font (or "Font" when nothing is overridden). */
export function fontFamilyLabel(value: string | undefined): string {
  const current = value ?? "";
  return FONT_FAMILY_OPTIONS.find((option) => option.value === current)?.label ?? "Font";
}
