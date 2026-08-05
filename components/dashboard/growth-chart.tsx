"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Static mock data for the charts
interface ChartPoint {
  date: string;
  tweets: number;
  aiGenerations: number;
}

const mock7DData: ChartPoint[] = [
  { date: "OCT 25", tweets: 120, aiGenerations: 200 },
  { date: "OCT 26", tweets: 150, aiGenerations: 220 },
  { date: "OCT 27", tweets: 190, aiGenerations: 260 },
  { date: "OCT 28", tweets: 220, aiGenerations: 300 },
  { date: "OCT 29", tweets: 310, aiGenerations: 350 },
  { date: "OCT 30", tweets: 420, aiGenerations: 400 },
  { date: "OCT 31", tweets: 490, aiGenerations: 430 },
];

const mock30DData: ChartPoint[] = [
  { date: "OCT 01", tweets: 50, aiGenerations: 160 },
  { date: "OCT 04", tweets: 100, aiGenerations: 200 },
  { date: "OCT 08", tweets: 190, aiGenerations: 320 },
  { date: "OCT 12", tweets: 270, aiGenerations: 410 },
  { date: "OCT 15", tweets: 350, aiGenerations: 460 },
  { date: "OCT 19", tweets: 420, aiGenerations: 510 },
  { date: "OCT 22", tweets: 680, aiGenerations: 580 },
  { date: "OCT 26", tweets: 850, aiGenerations: 710 },
  { date: "OCT 30", tweets: 1000, aiGenerations: 800 },
];

const mock90DData: ChartPoint[] = [
  { date: "AUG 01", tweets: 120, aiGenerations: 300 },
  { date: "AUG 15", tweets: 240, aiGenerations: 410 },
  { date: "SEP 01", tweets: 380, aiGenerations: 550 },
  { date: "SEP 15", tweets: 490, aiGenerations: 620 },
  { date: "OCT 01", tweets: 650, aiGenerations: 700 },
  { date: "OCT 15", tweets: 850, aiGenerations: 780 },
  { date: "OCT 30", tweets: 1200, aiGenerations: 900 },
];

export function GrowthChart() {
  const [activeTab, setActiveTab] = React.useState<"tweets" | "ai">("tweets");
  const [timeframe, setTimeframe] = React.useState<"7D" | "30D" | "90D">("30D");
  const [hoveredPointIdx, setHoveredPointIdx] = React.useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = React.useState<{ x: number; y: number } | null>(null);

  // SVG chart configuration - paddingLeft and paddingRight are 0 for true edge-to-edge drawing
  const width = 600;
  const height = 240;
  const paddingLeft = 0;
  const paddingRight = 0;
  const paddingTop = 20;
  const paddingBottom = 35;

  // Retrieve current active data
  const data = React.useMemo(() => {
    switch (timeframe) {
      case "7D":
        return mock7DData;
      case "90D":
        return mock90DData;
      case "30D":
      default:
        return mock30DData;
    }
  }, [timeframe]);

  // Max value calculation for scaling y-axis
  const maxVal = React.useMemo(() => {
    const allVals = data.flatMap((d) => [d.tweets, d.aiGenerations]);
    return Math.max(...allVals, 1.2) * 1.15; // Give extra spacing on top
  }, [data]);

  // Coordinates mapping
  const points = React.useMemo(() => {
    const usableWidth = width - paddingLeft - paddingRight;
    const usableHeight = height - paddingTop - paddingBottom;

    return data.map((pt, idx) => {
      const x = paddingLeft + (idx / (data.length - 1)) * usableWidth;
      const yTweets = height - paddingBottom - (pt.tweets / maxVal) * usableHeight;
      const yAI = height - paddingBottom - (pt.aiGenerations / maxVal) * usableHeight;
      return { x, yTweets, yAI, ...pt };
    });
  }, [data, maxVal]);

  // Create SVG path string (using bezier curve smoothing)
  const getPathD = (yKey: "yTweets" | "yAI") => {
    if (points.length === 0) return "";
    let d = `M ${points[0].x} ${points[0][yKey]}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const cpX1 = curr.x + (next.x - curr.x) / 3;
      const cpY1 = curr[yKey];
      const cpX2 = curr.x + (2 * (next.x - curr.x)) / 3;
      const cpY2 = next[yKey];
      d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next[yKey]}`;
    }
    return d;
  };

  const getAreaD = (yKey: "yTweets" | "yAI") => {
    const pathD = getPathD(yKey);
    if (!pathD) return "";
    const first = points[0];
    const last = points[points.length - 1];
    return `${pathD} L ${last.x} ${height - paddingBottom} L ${first.x} ${height - paddingBottom} Z`;
  };

  // Handle mouse move inside SVG to snap to closest X coordinate
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const svgX = clientX * scaleX;

    let closestIdx = 0;
    let minDiff = Infinity;
    points.forEach((pt, idx) => {
      const diff = Math.abs(pt.x - svgX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });

    setHoveredPointIdx(closestIdx);
    setTooltipPos({
      x: clientX,
      y: (points[closestIdx][activeTab === "tweets" ? "yTweets" : "yAI"] / scaleY) - 15,
    });
  };

  const handleMouseLeave = () => {
    setHoveredPointIdx(null);
    setTooltipPos(null);
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1.0].map((ratio) => Math.round(maxVal * ratio));

  return (
    <Card className="border-border/40 bg-card shadow-sm relative overflow-hidden">
      {/* Top Header toolbar (Padded) */}
      <div className="p-6 pb-0 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
              Growth & Activity
            </span>
            <div className="flex items-center gap-6 border-b border-border/10 pb-0.5">
              <button
                onClick={() => setActiveTab("tweets")}
                className={cn(
                  "pb-2 text-lg font-bold text-muted-foreground transition-all border-b-2 border-transparent hover:text-foreground cursor-pointer leading-tight",
                  activeTab === "tweets" && "text-foreground border-primary"
                )}
              >
                Tweets Collected
              </button>
              <button
                onClick={() => setActiveTab("ai")}
                className={cn(
                  "pb-2 text-lg font-bold text-muted-foreground transition-all border-b-2 border-transparent hover:text-foreground cursor-pointer leading-tight",
                  activeTab === "ai" && "text-foreground border-primary"
                )}
              >
                AI Generations
              </button>
            </div>
          </div>

          {/* Timeframe switcher */}
          <div className="inline-flex rounded-lg bg-secondary/40 p-1 border border-border/15 shrink-0 self-start sm:self-center">
            {(["7D", "30D", "90D"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={cn(
                  "rounded-md px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all cursor-pointer",
                  timeframe === t && "bg-card text-foreground shadow-sm font-bold"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SVG Chart display (Spans full horizontal card width, no side padding) */}
      <CardContent className="p-0 mt-6 relative w-full h-[240px] select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Definitions for Glow / Gradients */}
          <defs>
            <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#8b5cf6" floodOpacity="0.3" />
            </filter>
            
            <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {yTicks.map((tick, idx) => {
            const y = height - paddingBottom - (tick / maxVal) * (height - paddingTop - paddingBottom);
            return (
              <g key={idx} className="opacity-40">
                <line
                  x1={0}
                  y1={y}
                  x2={width}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                {/* Floating Y Axis text labels placed inside the grid area */}
                {idx > 0 && (
                  <text
                    x={12}
                    y={y - 6}
                    textAnchor="start"
                    className="text-[10px] font-bold fill-muted-foreground/60 font-sans"
                  >
                    {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
                  </text>
                )}
              </g>
            );
          })}

          {/* ── Area fills under curve ────────────────────── */}
          {/* AI Generations Area */}
          <path
            d={getAreaD("yAI")}
            fill="url(#blueGradient)"
            className="transition-all duration-300"
          />
          {/* Tweets Collected Area */}
          <path
            d={getAreaD("yTweets")}
            fill="url(#purpleGradient)"
            className="transition-all duration-300"
          />

          {/* ── Line strokes ──────────────────────────────── */}
          {/* AI Generations line */}
          <path
            d={getPathD("yAI")}
            fill="none"
            stroke="#60a5fa"
            strokeWidth={activeTab === "ai" ? "3" : "1.8"}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("transition-all duration-300", activeTab === "ai" ? "opacity-100" : "opacity-40")}
          />

          {/* Tweets Collected line */}
          <path
            d={getPathD("yTweets")}
            fill="none"
            stroke="#8b5cf6"
            strokeWidth={activeTab === "tweets" ? "3" : "1.8"}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={activeTab === "tweets" ? "url(#glow)" : undefined}
            className={cn("transition-all duration-300", activeTab === "tweets" ? "opacity-100" : "opacity-40")}
          />

          {/* Hover Vertical Guide Line */}
          {hoveredPointIdx !== null && (
            <line
              x1={points[hoveredPointIdx].x}
              y1={paddingTop}
              x2={points[hoveredPointIdx].x}
              y2={height - paddingBottom}
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              className="opacity-60"
            />
          )}

          {/* Hover Circles */}
          {hoveredPointIdx !== null && (
            <>
              {/* Tweets Circle */}
              <circle
                cx={points[hoveredPointIdx].x}
                cy={points[hoveredPointIdx].yTweets}
                r={activeTab === "tweets" ? "6" : "4"}
                fill="#8b5cf6"
                stroke="var(--card)"
                strokeWidth="2"
                className="shadow-sm"
              />
              {/* AI circle */}
              <circle
                cx={points[hoveredPointIdx].x}
                cy={points[hoveredPointIdx].yAI}
                r={activeTab === "ai" ? "6" : "4"}
                fill="#60a5fa"
                stroke="var(--card)"
                strokeWidth="2"
                className="shadow-sm"
              />
            </>
          )}

          {/* X Axis Date labels with safe edge margins */}
          {points.map((pt, idx) => {
            const isTick = data.length <= 7 || idx % 2 === 0 || idx === data.length - 1;
            if (!isTick) return null;

            let anchor: "middle" | "start" | "end" = "middle";
            let xOffset = pt.x;
            if (idx === 0) {
              anchor = "start";
              xOffset = 16;
            } else if (idx === data.length - 1) {
              anchor = "end";
              xOffset = width - 16;
            }

            return (
              <text
                key={idx}
                x={xOffset}
                y={height - 12}
                textAnchor={anchor}
                className="text-[10px] font-bold fill-muted-foreground/70 font-sans"
              >
                {pt.date}
              </text>
            );
          })}
        </svg>

        {/* Floating Tooltip Card */}
        {hoveredPointIdx !== null && tooltipPos && (
          <div
            className="absolute pointer-events-none rounded-lg border border-border bg-popover text-popover-foreground px-3 py-2 text-xs shadow-md space-y-1 z-20 font-sans transition-all duration-75"
            style={{
              left: `${tooltipPos.x}px`,
              top: `${tooltipPos.y - 45}px`,
              transform: "translateX(-50%)",
            }}
          >
            <p className="font-bold text-foreground text-[10px] uppercase text-muted-foreground leading-none">
              {points[hoveredPointIdx].date}
            </p>
            <div className="flex items-center gap-4 text-xs font-semibold pt-1">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#8b5cf6]" />
                <span>Tweets: <b>{points[hoveredPointIdx].tweets}</b></span>
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#60a5fa]" />
                <span>AI Gen: <b>{points[hoveredPointIdx].aiGenerations}</b></span>
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
