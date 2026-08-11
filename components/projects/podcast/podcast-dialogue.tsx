"use client";

import * as React from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import type { PodcastHostConfig } from "@/types/podcast-scripts";

export interface PodcastDialogueOptions {
  /** Host roster used to resolve speaker ids to names in the node view. */
  hosts: PodcastHostConfig[];
  HTMLAttributes: Record<string, unknown>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    podcastDialogue: {
      setPodcastDialogue: (attributes?: { speakerId?: string }) => ReturnType;
    };
  }
}

/**
 * Block node for a single dialogue turn. Editable text is the node's inline
 * content; the speaker id + source refs live on node attributes so the
 * canonical round-trip (scriptToHtml ↔ htmlToScript) is lossless.
 */
export const PodcastDialogueExtension = Node.create<PodcastDialogueOptions>({
  name: "podcastDialogue",

  group: "block",

  content: "text*",

  defining: true,

  addOptions() {
    return {
      hosts: [],
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      speakerId: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-speaker-id") ?? "",
        renderHTML: (attributes) => ({ "data-speaker-id": attributes.speakerId || "" }),
      },
      sourceIds: {
        default: [],
        parseHTML: (element) => {
          const raw = element.getAttribute("data-source-ids");
          return raw
            ? raw
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [];
        },
        renderHTML: (attributes) => ({
          "data-source-ids": (attributes.sourceIds ?? []).join(","),
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'p[data-type="podcast-dialogue"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["p", mergeAttributes({ "data-type": "podcast-dialogue" }, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setPodcastDialogue:
        (attributes) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { speakerId: attributes?.speakerId ?? "", sourceIds: [] },
          }),
    };
  },

  addNodeView() {
    const hosts = this.options.hosts;
    return ReactNodeViewRenderer((props) => <PodcastDialogueNodeView {...props} hosts={hosts} />);
  },
});

function PodcastDialogueNodeView({
  node,
  updateAttributes,
  selected,
  hosts,
}: NodeViewProps & { hosts: PodcastHostConfig[] }) {
  const speakerId = (node.attrs.speakerId as string) || "";

  const changeSpeaker = (id: string) => {
    updateAttributes({ speakerId: id });
  };

  return (
    <NodeViewWrapper
      as="p"
      className="podcast-dialogue"
      data-speaker-id={speakerId}
      data-selected={selected || undefined}
    >
      <span className="podcast-speaker" contentEditable={false}>
        <span className="podcast-speaker__dot" />
        <select
          value={speakerId}
          onChange={(e) => changeSpeaker(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className="podcast-speaker__select"
          aria-label="Speaker"
        >
          {hosts.length === 0 && <option value="">No hosts</option>}
          {hosts.map((host) => (
            <option key={host.id} value={host.id}>
              {host.name}
            </option>
          ))}
        </select>
      </span>
      <NodeViewContent className="podcast-speech" />
    </NodeViewWrapper>
  );
}
