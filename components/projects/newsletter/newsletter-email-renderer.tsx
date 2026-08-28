/**
 * NewsletterEmailRenderer
 * Canonical NewsletterDraft → React Email components → HTML string
 *
 * The single canonical renderer used for:
 *   - In-app preview
 *   - Send test email
 *   - Actual email delivery
 *
 * Renders the canonical draft: the edition title as the masthead, then each
 * section (heading + blocks). Block text is email-safe plain text (HTML tags
 * stripped); `subjectLine`/`previewText` become the message metadata.
 */

import * as React from "react";
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Heading,
  Link,
  Hr,
} from "@react-email/components";
import type { ArticleBlock } from "@/types/articles";
import type { NewsletterDraft, NewsletterSection } from "@/types/newsletter";

interface NewsletterEmailRendererProps {
  draft: NewsletterDraft;
  senderName?: string;
}

function stripHtml(value?: string): string {
  return (value ?? "").replace(/<[^>]+>/g, "").trim();
}

function renderBlock(block: ArticleBlock, key: string | number): React.ReactNode {
  switch (block.kind) {
    case "heading": {
      const level = block.level && block.level >= 1 && block.level <= 4 ? block.level : 2;
      return (
        <Heading
          key={key}
          as={`h${level}` as "h1" | "h2" | "h3" | "h4"}
          style={{
            fontFamily: "'Georgia', serif",
            color: "#111111",
            marginBottom: "12px",
            marginTop: level === 1 ? "0" : "24px",
            fontSize: level === 1 ? "28px" : level === 2 ? "22px" : "18px",
            fontWeight: "700",
            lineHeight: "1.3",
            textAlign: level === 1 ? "center" : "left",
          }}
        >
          {stripHtml(block.text) || "Section Heading"}
        </Heading>
      );
    }

    case "paragraph":
      return (
        <Text
          key={key}
          style={{
            fontFamily: "'Georgia', serif",
            fontSize: "16px",
            lineHeight: "1.7",
            color: "#333333",
            marginBottom: "16px",
          }}
        >
          {stripHtml(block.text) || ""}
        </Text>
      );

    case "quote":
      return (
        <Section
          key={key}
          style={{
            borderLeft: "4px solid #6366f1",
            paddingLeft: "20px",
            marginBottom: "24px",
          }}
        >
          <Text
            style={{
              fontFamily: "'Georgia', serif",
              fontSize: "17px",
              fontStyle: "italic",
              color: "#444444",
              lineHeight: "1.6",
              margin: "0",
            }}
          >
            &ldquo;{stripHtml(block.text)}&rdquo;
          </Text>
        </Section>
      );

    case "list":
      return (
        <Section key={key} style={{ marginBottom: "20px" }}>
          {(block.items ?? []).map((item, i) => (
            <Text
              key={i}
              style={{
                fontFamily: "'Georgia', serif",
                fontSize: "15px",
                lineHeight: "1.6",
                color: "#333333",
                marginBottom: "8px",
                paddingLeft: "16px",
              }}
            >
              {`• ${stripHtml(item)}`}
            </Text>
          ))}
        </Section>
      );

    case "code":
      return (
        <Section
          key={key}
          style={{
            backgroundColor: "#0f172a",
            borderRadius: "8px",
            padding: "16px 20px",
            marginBottom: "20px",
          }}
        >
          <Text
            style={{
              fontFamily: "'Menlo', 'Courier New', monospace",
              fontSize: "13px",
              lineHeight: "1.6",
              color: "#e2e8f0",
              margin: "0",
              whiteSpace: "pre-wrap",
            }}
          >
            {stripHtml(block.text)}
          </Text>
        </Section>
      );

    case "divider":
      return (
        <Hr
          key={key}
          style={{
            borderColor: "#e5e7eb",
            borderTopWidth: "1px",
            margin: "32px 0",
          }}
        />
      );

    case "callout":
      return (
        <Section
          key={key}
          style={{
            backgroundColor: "#f0f0ff",
            borderRadius: "8px",
            padding: "20px 24px",
            marginBottom: "24px",
          }}
        >
          <Text
            style={{
              fontSize: "15px",
              lineHeight: "1.6",
              color: "#333333",
              margin: "0",
            }}
          >
            {stripHtml(block.text)}
          </Text>
        </Section>
      );

    default:
      return null;
  }
}

function renderSection(section: NewsletterSection): React.ReactNode {
  return (
    <React.Fragment key={section.id}>
      <Heading
        as="h2"
        style={{
          fontFamily: "'Georgia', serif",
          color: "#111111",
          fontSize: "22px",
          fontWeight: "700",
          lineHeight: "1.3",
          marginTop: "28px",
          marginBottom: "14px",
        }}
      >
        {stripHtml(section.headingHtml) || section.heading}
      </Heading>
      {section.blocks.map((block, i) => renderBlock(block, `${section.id}-${i}`))}
    </React.Fragment>
  );
}

export function NewsletterEmailRenderer({
  draft,
  senderName = "Sonara",
}: NewsletterEmailRendererProps) {
  return (
    <Html lang="en">
      <Head>
        {draft.previewText && <meta name="description" content={draft.previewText} />}
      </Head>
      <Body
        style={{
          backgroundColor: "#f6f6f6",
          fontFamily: "'Georgia', serif",
          margin: "0",
          padding: "40px 0",
        }}
      >
        <Container
          style={{
            backgroundColor: "#ffffff",
            maxWidth: "640px",
            margin: "0 auto",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          }}
        >
          {/* Publication header */}
          <Section
            style={{
              backgroundColor: "#111111",
              padding: "28px 48px",
              textAlign: "center",
            }}
          >
            <Text
              style={{
                color: "#ffffff",
                fontSize: "11px",
                fontWeight: "700",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                margin: "0",
                fontFamily: "Arial, sans-serif",
              }}
            >
              {senderName} | The Creator Brief
            </Text>
            {draft.title && (
              <Text
                style={{
                  color: "#ffffff",
                  fontFamily: "'Georgia', serif",
                  fontSize: "24px",
                  fontWeight: "700",
                  margin: "12px 0 0",
                }}
              >
                {stripHtml(draft.title)}
              </Text>
            )}
          </Section>

          {/* Content area */}
          <Section style={{ padding: "40px 48px 32px" }}>
            {draft.sections.length === 0 ? (
              <Text style={{ color: "#888888", textAlign: "center", fontSize: "15px" }}>
                No content yet. Write the edition in the editor.
              </Text>
            ) : (
              draft.sections.map(renderSection)
            )}
          </Section>
        </Container>

        {/* Email footer */}
        <Section style={{ textAlign: "center", padding: "24px 0" }}>
          <Text
            style={{
              fontSize: "11px",
              color: "#aaaaaa",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Sent by {senderName} &bull;{" "}
            <Link href="#unsubscribe" style={{ color: "#aaaaaa" }}>
              Unsubscribe
            </Link>
          </Text>
        </Section>
      </Body>
    </Html>
  );
}