"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { FileText, Inbox, KeyRound, List, Lock, Mail, Mic, ShieldCheck } from "lucide-react";
import { SourceBadge, type SourceType } from "@/components/landing/source-card";

const RING: SourceType[] = ["x", "substack", "linkedin", "web", "note"];

type StageCopy = {
  kicker: string;
  title: ReactNode;
  body: string;
  footLeft: string;
  footRight: string;
  visual: "orbit" | "formats" | "inbox" | "code" | "lock" | "key" | "connect";
};

const STAGES: Record<string, StageCopy> = {
  "/login": {
    kicker: "Welcome back",
    title: (
      <>
        Your collection
        <br />
        is still here.
      </>
    ),
    body: "Pick up the threads, notes, and drafts you left last time. Nothing was scattered while you were away.",
    footLeft: "X · Substack · LinkedIn · Web · Notes",
    footRight: "Waiting in your workspace",
    visual: "orbit",
  },
  "/register": {
    kicker: "Create an account",
    title: (
      <>
        One home for
        <br />
        everything you save.
      </>
    ),
    body: "Bring ideas in from anywhere. Ship them as an article, a thread, a newsletter, or a podcast — same voice, your choice.",
    footLeft: "Start free. No card required.",
    footRight: "Articles · Threads · Newsletters · Podcasts",
    visual: "formats",
  },
  "/forgot-password": {
    kicker: "Account recovery",
    title: (
      <>
        Locked out
        <br />
        happens.
      </>
    ),
    body: "We’ll send a short code to the email on your account. No password guessing. No support ticket.",
    footLeft: "Usually arrives in under a minute",
    footRight: "Check spam if it’s quiet",
    visual: "lock",
  },
  "/verify-reset-otp": {
    kicker: "Almost in",
    title: (
      <>
        Six characters.
        <br />
        That’s the key.
      </>
    ),
    body: "Enter the code from your inbox, then you’ll set a new password. The code expires — don’t linger.",
    footLeft: "One-time code",
    footRight: "Then a new password",
    visual: "code",
  },
  "/reset-password": {
    kicker: "New credentials",
    title: (
      <>
        Choose something
        <br />
        only you know.
      </>
    ),
    body: "Make it long enough to be boring. You’ll use this every time you come back to Sonara.",
    footLeft: "Stored hashed. Never shown again.",
    footRight: "Then you’re back in",
    visual: "key",
  },
  "/verify-email": {
    kicker: "Confirm it’s you",
    title: (
      <>
        We sent a code
        <br />
        to your inbox.
      </>
    ),
    body: "This keeps collections and drafts tied to an address you control. One check, then the workspace opens.",
    footLeft: "Look for Sonara in your inbox",
    footRight: "Codes expire for a reason",
    visual: "code",
  },
  "/oauth/callback": {
    kicker: "Google",
    title: (
      <>
        Connecting
        <br />
        your account.
      </>
    ),
    body: "If this worked, you’ll land in the dashboard. If it didn’t, you can always sign in with email instead.",
    footLeft: "Secure OAuth",
    footRight: "Same workspace either way",
    visual: "connect",
  },
};

const FALLBACK: StageCopy = STAGES["/login"];

function MiniOrbit({ reduce }: { reduce: boolean }) {
  const size = 220;
  const icon = 44;
  const radius = size / 2 - icon / 2;

  return (
    <div className="relative mx-auto mt-10" style={{ width: size, height: size }}>
      <div
        className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-white/20"
        style={{ width: radius * 2, height: radius * 2, transform: "translate(-50%, -50%)" }}
      />
      <div className={reduce ? "absolute inset-0" : "son-orbit absolute inset-0"}>
        {RING.map((type, i) => {
          const angle = (i / RING.length) * 360;
          return (
            <div
              key={type}
              className="absolute left-1/2 top-1/2 h-0 w-0"
              style={{ transform: `rotate(${angle}deg) translateY(-${radius}px)` }}
            >
              <div
                className={
                  reduce
                    ? "absolute grid place-items-center rounded-full border border-white/10 bg-white text-zinc-900 shadow-lg"
                    : "son-orbit-reverse absolute grid place-items-center rounded-full border border-white/10 bg-white text-zinc-900 shadow-lg"
                }
                style={{
                  width: icon,
                  height: icon,
                  left: -icon / 2,
                  top: -icon / 2,
                }}
              >
                <SourceBadge type={type} size="sm" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const FORMATS = [
  { icon: FileText, label: "Article", hint: "Longform from a collection" },
  { icon: List, label: "Thread", hint: "Posts that actually sequence" },
  { icon: Mail, label: "Newsletter", hint: "An edition, not a dump" },
  { icon: Mic, label: "Podcast", hint: "Spoken from the same sources" },
] as const;

function FormatsVisual() {
  return (
    <ul className="mt-10 max-w-sm space-y-2.5">
      {FORMATS.map((f) => (
        <li
          key={f.label}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-400/15 text-sky-300">
            <f.icon className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[13px] font-semibold text-white">{f.label}</span>
            <span className="block text-[12px] text-zinc-500">{f.hint}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function InboxVisual() {
  return (
    <div className="mt-10 max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-center gap-3 text-zinc-300">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-400/15 text-sky-300">
          <Inbox className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[13px] font-semibold text-white">Sonara codes</p>
          <p className="text-[12px] text-zinc-500">to you · just now</p>
        </div>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-zinc-400">
        Your reset code is <span className="font-mono text-white">K7·M2·QX</span>. It expires soon —
        this is only a preview of the email, not the real code.
      </p>
    </div>
  );
}

function CodeVisual() {
  return (
    <div className="mt-10 flex gap-2">
      {["S", "O", "N", "A", "R", "A"].map((ch, i) => (
        <span
          key={`${ch}-${i}`}
          className="grid h-12 w-10 place-items-center rounded-xl border border-white/15 bg-white/[0.05] font-mono text-[15px] font-semibold text-white"
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

function LockVisual() {
  return (
    <div className="mt-10 flex items-center gap-4">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-sky-300">
        <Lock className="h-7 w-7" />
      </span>
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-dashed border-white/20 text-zinc-500">
        <Mail className="h-7 w-7" />
      </span>
      <span className="text-[13px] text-zinc-500">Email → code → back in</span>
    </div>
  );
}

function KeyVisual() {
  return (
    <div className="mt-10 max-w-xs space-y-2">
      <div className="flex items-center gap-3 text-zinc-300">
        <KeyRound className="h-5 w-5 text-sky-300" />
        <span className="text-[13px] font-medium">New password</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-4/5 rounded-full bg-sky-400" />
      </div>
      <p className="text-[12px] text-zinc-500">Strong enough. Unique to Sonara.</p>
    </div>
  );
}

function ConnectVisual() {
  return (
    <div className="mt-10 flex items-center gap-3 text-zinc-300">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-zinc-900 text-[15px] font-bold">
        G
      </span>
      <span className="h-px w-10 bg-white/20" />
      <ShieldCheck className="h-5 w-5 text-sky-300" />
      <span className="h-px w-10 bg-white/20" />
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/[0.06] text-[13px] font-bold">
        S
      </span>
    </div>
  );
}

function StageVisual({ kind, reduce }: { kind: StageCopy["visual"]; reduce: boolean }) {
  switch (kind) {
    case "formats":
      return <FormatsVisual />;
    case "inbox":
      return <InboxVisual />;
    case "code":
      return <CodeVisual />;
    case "lock":
      return <LockVisual />;
    case "key":
      return <KeyVisual />;
    case "connect":
      return <ConnectVisual />;
    default:
      return <MiniOrbit reduce={reduce} />;
  }
}

export function AuthStage() {
  const pathname = usePathname() ?? "/login";
  const reduce = !!useReducedMotion();
  const stage = STAGES[pathname] ?? FALLBACK;

  return (
    <aside className="relative isolate hidden overflow-hidden bg-zinc-950 text-zinc-50 lg:flex lg:flex-col lg:justify-between">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at 20% 0%, rgba(13,116,206,0.35) 0%, transparent 55%), radial-gradient(ellipse at 100% 100%, rgba(13,116,206,0.18) 0%, transparent 50%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        aria-hidden="true"
        style={{
          backgroundImage: "radial-gradient(#fff 0.8px, transparent 0.8px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative z-10 px-10 pt-10">
        <Link href="/" className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <Image
            src="/logo-white.png"
            alt=""
            width={28}
            height={17}
            className="h-7 w-auto object-contain"
          />
          <span className="text-[17px] font-bold tracking-tight">Sonara</span>
        </Link>
      </div>

      <div className="relative z-10 px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-300">
          {stage.kicker}
        </p>
        <h2
          className="mt-5 max-w-md font-semibold tracking-tighter"
          style={{ fontSize: "clamp(36px, 4vw, 52px)", lineHeight: 1.05 }}
        >
          {stage.title}
        </h2>
        <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-zinc-400">{stage.body}</p>
        <StageVisual kind={stage.visual} reduce={reduce} />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-4 px-10 pb-10 text-[12px] text-zinc-500">
        <span>{stage.footLeft}</span>
        <span className="text-right">{stage.footRight}</span>
      </div>
    </aside>
  );
}
