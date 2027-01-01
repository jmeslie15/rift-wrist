"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Target = {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: "minion" | "champion" | "minimap";
};

const TARGETS: Target[] = [
  { id: "m1", x: 18, y: 62, r: 3.2, kind: "minion" },
  { id: "m2", x: 28, y: 58, r: 3.2, kind: "minion" },
  { id: "m3", x: 38, y: 64, r: 3.2, kind: "minion" },
  { id: "c1", x: 62, y: 42, r: 4.4, kind: "champion" },
  { id: "map", x: 90, y: 86, r: 5.2, kind: "minimap" },
];

export function FlickPractice() {
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [activeId, setActiveId] = useState(TARGETS[0].id);
  const [lastResult, setLastResult] = useState<"hit" | "miss" | null>(null);

  const active = useMemo(
    () => TARGETS.find((target) => target.id === activeId) ?? TARGETS[0],
    [activeId],
  );

  const total = hits + misses;
  const accuracy = total === 0 ? null : Math.round((hits / total) * 100);

  function nextTarget(fromId: string) {
    const index = TARGETS.findIndex((target) => target.id === fromId);
    const next = TARGETS[(index + 1) % TARGETS.length];
    setActiveId(next.id);
  }

  function handlePadClick(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;
    const centerX = (active.x / 100) * rect.width;
    const centerY = (active.y / 100) * rect.height;
    const radius = (active.r / 100) * rect.width;
    const hit = Math.hypot(clickX - centerX, clickY - centerY) <= radius + 4;

    if (hit) {
      setHits((value) => value + 1);
      setLastResult("hit");
      nextTarget(active.id);
    } else {
      setMisses((value) => value + 1);
      setLastResult("miss");
    }
  }

  function reset() {
    setHits(0);
    setMisses(0);
    setActiveId(TARGETS[0].id);
    setLastResult(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-base font-medium">Wrist flick pad</h3>
          <p className="text-sm text-muted-foreground">
            Click the glowing target. Minions are last-hit sized, the champion
            is a fight click, and the corner is a minimap flick.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{hits} hits</Badge>
          <Badge variant="outline">{misses} misses</Badge>
          {accuracy !== null ? (
            <Badge>{accuracy}%</Badge>
          ) : (
            <Badge variant="outline">No clicks yet</Badge>
          )}
        </div>
      </div>

      <div
        role="application"
        aria-label="Wrist flick practice pad"
        onClick={handlePadClick}
        className="relative aspect-[16/9] w-full cursor-crosshair overflow-hidden rounded-xl bg-[radial-gradient(circle_at_30%_20%,#1b3a2a,transparent_42%),linear-gradient(180deg,#102018,#0b1410)] ring-1 ring-foreground/15"
      >
        <div className="pointer-events-none absolute inset-x-0 top-3 text-center text-xs tracking-wide text-emerald-100/70">
          {lastResult === "hit"
            ? "Clean click. Next target."
            : lastResult === "miss"
              ? "Missed. Stay on the same target and flick again."
              : "Start with the first caster minion."}
        </div>
        {TARGETS.map((target) => {
          const isActive = target.id === active.id;
          return (
            <span
              key={target.id}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${target.x}%`,
                top: `${target.y}%`,
                width: `${target.r * 2}%`,
                height: `${target.r * 2 * (16 / 9)}%`,
                background:
                  target.kind === "minimap"
                    ? isActive
                      ? "rgba(200,170,110,0.95)"
                      : "rgba(200,170,110,0.28)"
                    : target.kind === "champion"
                      ? isActive
                        ? "rgba(220,80,80,0.95)"
                        : "rgba(220,80,80,0.28)"
                      : isActive
                        ? "rgba(90,190,120,0.95)"
                        : "rgba(90,190,120,0.28)",
                boxShadow: isActive
                  ? "0 0 0 3px rgba(255,255,255,0.35)"
                  : "none",
              }}
            />
          );
        })}
        <div className="pointer-events-none absolute right-[4%] bottom-[6%] h-[18%] w-[16%] rounded-md border border-amber-200/30 bg-black/30" />
      </div>

      {total === 0 ? (
        <p className="text-sm text-muted-foreground">
          Apply the settings first, then run twenty clicks. If you keep
          overshooting minions, drop DPI by 100. If you lift the mouse to reach
          the minimap, raise DPI by 100.
        </p>
      ) : accuracy !== null && accuracy < 70 ? (
        <p className="text-sm text-amber-200">
          Accuracy is under 70%. Drop DPI one step, keep mouse speed at 50, and
          try another twenty clicks.
        </p>
      ) : (
        <p className="text-sm text-emerald-200">
          That is a usable wrist-flick window. Take the same DPI into Practice
          Tool last-hits before you queue ranked.
        </p>
      )}

      <Button type="button" variant="outline" onClick={reset}>
        Reset pad
      </Button>
    </div>
  );
}
