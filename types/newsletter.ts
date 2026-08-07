/** Supported block types in a Newsletter document */
export type NewsletterBlockType =
  | "heading"
  | "paragraph"
  | "image"
  | "quote"
  | "list"
  | "divider"
  | "cta"
  | "callout"
  | "source_reference"
  | "spacer"
  | "footer";

export interface BaseNewsletterBlock {
  id: string;
  type: NewsletterBlockType;
  order: number;
}

export interface HeadingBlock extends BaseNewsletterBlock {
  type: "heading";
  content: string;
  level: 1 | 2 | 3;
}

export interface ParagraphBlock extends BaseNewsletterBlock {
  type: "paragraph";
  content: string; // Tiptap HTML
}

export interface ImageBlock extends BaseNewsletterBlock {
  type: "image";
  src: string;
  alt: string;
  caption?: string;
}

export interface QuoteBlock extends BaseNewsletterBlock {
  type: "quote";
  content: string;
  attribution?: string;
}

export interface ListBlock extends BaseNewsletterBlock {
  type: "list";
  items: string[];
  ordered: boolean;
}

export interface DividerBlock extends BaseNewsletterBlock {
  type: "divider";
}

export interface CtaBlock extends BaseNewsletterBlock {
  type: "cta";
  label: string;
  href: string;
  description?: string;
}

export interface CalloutBlock extends BaseNewsletterBlock {
  type: "callout";
  content: string;
  emoji?: string;
}

export interface SourceReferenceBlock extends BaseNewsletterBlock {
  type: "source_reference";
  tweetId: string;
  authorName: string;
  authorHandle: string;
  text: string;
}

export interface SpacerBlock extends BaseNewsletterBlock {
  type: "spacer";
  height: number; // px
}

export interface FooterBlock extends BaseNewsletterBlock {
  type: "footer";
  content: string;
}

export type NewsletterBlock =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | QuoteBlock
  | ListBlock
  | DividerBlock
  | CtaBlock
  | CalloutBlock
  | SourceReferenceBlock
  | SpacerBlock
  | FooterBlock;

/** The canonical Newsletter document — single source of truth */
export interface NewsletterDocument {
  title: string;
  blocks: NewsletterBlock[];
}

/** Edition metadata stored separately from the document */
export interface NewsletterEditionMeta {
  subjectLine: string;
  previewText: string;
  senderName: string;
  senderEmail: string;
  audienceId: string | null;
}

export function createBlock(type: NewsletterBlockType, order: number): NewsletterBlock {
  const base = { id: crypto.randomUUID(), order };
  switch (type) {
    case "heading": return { ...base, type, content: "", level: 2 };
    case "paragraph": return { ...base, type, content: "<p></p>" };
    case "image": return { ...base, type, src: "", alt: "" };
    case "quote": return { ...base, type, content: "" };
    case "list": return { ...base, type, items: [""], ordered: false };
    case "divider": return { ...base, type };
    case "cta": return { ...base, type, label: "Read More", href: "#" };
    case "callout": return { ...base, type, content: "", emoji: "💡" };
    case "source_reference": return { ...base, type, tweetId: "", authorName: "", authorHandle: "", text: "" };
    case "spacer": return { ...base, type, height: 24 };
    case "footer": return { ...base, type, content: "You're receiving this because you subscribed to our newsletter." };
    default: return { ...base, type: "paragraph", content: "<p></p>" } as ParagraphBlock;
  }
}
