"use client";

import { useEffect } from "react";
import { RotateCcw, Zap } from "lucide-react";

/**
 * GlobalError renders outside the root layout (no RootProvider, no fonts).
 * It must include its own <html> and <body> and inline critical styles.
 * We keep it minimal but on-brand.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Critical root layout error:", error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Critical error — Sonara</title>
        <style>{`
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          html, body { height: 100%; }
          body {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #0b0b0d;
            color: #f4f4f5;
            font-family: system-ui, -apple-system, sans-serif;
            padding: 1rem;
            text-align: center;
          }
          .orb {
            position: fixed;
            inset: 0;
            pointer-events: none;
            background: radial-gradient(circle at 50% 50%, rgba(248,113,113,0.07) 0%, transparent 65%);
          }
          .badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            border: 1px solid rgba(248,113,113,0.22);
            background: rgba(248,113,113,0.06);
            border-radius: 9999px;
            padding: 5px 14px;
            font-size: 11px;
            font-weight: 600;
            color: #f87171;
            letter-spacing: 0.04em;
            margin-bottom: 20px;
          }
          .icon { width: 14px; height: 14px; }
          h1 { font-size: 2rem; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 12px; }
          p { font-size: 14px; color: #71717a; line-height: 1.6; max-width: 380px; margin: 0 auto 8px; }
          .digest { font-family: monospace; font-size: 11px; color: #3f3f46; margin-bottom: 28px; }
          button {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 10px 24px;
            background: #171717;
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: opacity 150ms;
          }
          button:hover { opacity: 0.88; }
          .wrap { position: relative; z-index: 10; display: flex; flex-direction: column; align-items: center; }
          @keyframes spin { to { transform: rotate(360deg); } }
          .spin { animation: spin 1s linear infinite; }
        `}</style>
      </head>
      <body>
        <div className="orb" aria-hidden="true" />
        <div className="wrap">
          <div className="badge">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            Critical error
          </div>
          <h1>Application crashed</h1>
          <p>
            A critical error occurred at the root layout boundary. This is
            likely a network or deployment issue.
          </p>
          {error.digest && (
            <p className="digest">ref: {error.digest}</p>
          )}
          <button onClick={reset}>
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Reset application
          </button>
        </div>
      </body>
    </html>
  );
}
