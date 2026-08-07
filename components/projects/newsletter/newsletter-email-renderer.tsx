/**
 * NewsletterEmailRenderer
 * Newsletter JSON → React Email components → HTML string
 *
 * This is the single canonical renderer used for:
 *   - In-app preview
 *   - Send test email
 *   - Actual email delivery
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
  Img,
  Link,
  Button,
  Hr,
} from "@react-email/components";
import type { NewsletterDocument, NewsletterBlock } from "@/types/newsletter";

interface NewsletterEmailRendererProps {
  document: NewsletterDocument;
  previewText?: string;
  senderName?: string;
}

function renderBlock(block: NewsletterBlock): React.ReactNode {
  switch (block.type) {
    case "heading":
      return (
        <Heading
          key={block.id}
          as={`h${block.level}`}
          style={{
            fontFamily: "'Georgia', serif",
            color: "#111111",
            marginBottom: "12px",
            marginTop: block.level === 1 ? "0" : "24px",
            fontSize: block.level === 1 ? "28px" : block.level === 2 ? "22px" : "18px",
            fontWeight: "700",
            lineHeight: "1.3",
            textAlign: block.level === 1 ? "center" : "left",
          }}
        >
          {block.content || (block.level === 1 ? "Newsletter Title" : "Section Heading")}
        </Heading>
      );

    case "paragraph":
      // Strip HTML tags for email-safe text
      const plainText = block.content.replace(/<[^>]+>/g, "");
      return (
        <Text
          key={block.id}
          style={{
            fontFamily: "'Georgia', serif",
            fontSize: "16px",
            lineHeight: "1.7",
            color: "#333333",
            marginBottom: "16px",
          }}
        >
          {plainText || ""}
        </Text>
      );

    case "image":
      return block.src ? (
        <Section key={block.id} style={{ marginBottom: "24px" }}>
          <Img
            src={block.src}
            alt={block.alt}
            width="600"
            style={{
              width: "100%",
              borderRadius: "8px",
              display: "block",
            }}
          />
          {block.caption && (
            <Text
              style={{
                fontSize: "12px",
                color: "#888888",
                textAlign: "center",
                marginTop: "8px",
                fontStyle: "italic",
              }}
            >
              {block.caption}
            </Text>
          )}
        </Section>
      ) : null;

    case "quote":
      return (
        <Section
          key={block.id}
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
            &ldquo;{block.content}&rdquo;
          </Text>
          {block.attribution && (
            <Text
              style={{
                fontSize: "13px",
                color: "#888888",
                marginTop: "8px",
                fontWeight: "600",
              }}
            >
              — {block.attribution}
            </Text>
          )}
        </Section>
      );

    case "list":
      return (
        <Section key={block.id} style={{ marginBottom: "20px" }}>
          {block.items.map((item, i) => (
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
              {block.ordered ? `${i + 1}. ` : "• "}
              {item}
            </Text>
          ))}
        </Section>
      );

    case "divider":
      return (
        <Hr
          key={block.id}
          style={{
            borderColor: "#e5e7eb",
            borderTopWidth: "1px",
            margin: "32px 0",
          }}
        />
      );

    case "cta":
      return (
        <Section key={block.id} style={{ textAlign: "center", marginBottom: "32px" }}>
          {block.description && (
            <Text
              style={{
                fontSize: "15px",
                color: "#666666",
                marginBottom: "16px",
              }}
            >
              {block.description}
            </Text>
          )}
          <Button
            href={block.href}
            style={{
              backgroundColor: "#6366f1",
              color: "#ffffff",
              padding: "12px 28px",
              borderRadius: "6px",
              fontWeight: "700",
              fontSize: "15px",
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            {block.label}
          </Button>
        </Section>
      );

    case "callout":
      return (
        <Section
          key={block.id}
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
            {block.emoji && `${block.emoji} `}{block.content}
          </Text>
        </Section>
      );

    case "source_reference":
      return (
        <Section
          key={block.id}
          style={{
            backgroundColor: "#f9f9f9",
            border: "1px solid #e5e7eb",
            borderRadius: "6px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <Text
            style={{
              fontSize: "13px",
              color: "#888888",
              fontWeight: "700",
              marginBottom: "6px",
            }}
          >
            @{block.authorHandle} · {block.authorName}
          </Text>
          <Text
            style={{
              fontSize: "14px",
              color: "#444444",
              fontStyle: "italic",
              lineHeight: "1.5",
              margin: "0",
            }}
          >
            &ldquo;{block.text}&rdquo;
          </Text>
        </Section>
      );

    case "spacer":
      return (
        <Section key={block.id} style={{ height: `${block.height}px`, display: "block" }} />
      );

    case "footer":
      return (
        <Section
          key={block.id}
          style={{
            borderTop: "1px solid #e5e7eb",
            paddingTop: "24px",
            marginTop: "32px",
          }}
        >
          <Text
            style={{
              fontSize: "12px",
              color: "#aaaaaa",
              textAlign: "center",
              lineHeight: "1.6",
            }}
          >
            {block.content}
          </Text>
        </Section>
      );

    default:
      return null;
  }
}

export function NewsletterEmailRenderer({
  document,
  previewText,
  senderName = "Sonara",
}: NewsletterEmailRendererProps) {
  return (
    <Html lang="en">
      <Head>
        {previewText && (
          <meta name="description" content={previewText} />
        )}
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
          </Section>

          {/* Content area */}
          <Section style={{ padding: "40px 48px 32px" }}>
            {document.blocks.length === 0 ? (
              <Text style={{ color: "#888888", textAlign: "center", fontSize: "15px" }}>
                No content yet. Add blocks in the editor.
              </Text>
            ) : (
              document.blocks
                .slice()
                .sort((a, b) => a.order - b.order)
                .map(renderBlock)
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
