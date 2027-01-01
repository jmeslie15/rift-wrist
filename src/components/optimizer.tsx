"use client";

import { useMemo, useState } from "react";
import { Check, Copy, MousePointer2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FlickPractice } from "@/components/flick-practice";
import {
  DEFAULT_INPUT,
  DISPLAY_LABEL,
  formatSettingsCard,
  parsePositiveNumber,
  recommend,
  type DisplayKind,
  type FeelKind,
  type OsKind,
  type SettingRow,
  type SetupInput,
} from "@/lib/recommend";

function SettingTable({ rows }: { rows: SettingRow[] }) {
  return (
    <div className="space-y-3">
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div
            key={`${row.where}-${row.name}-card`}
            className="rounded-lg border border-border/70 px-3 py-3"
          >
            <p className="font-medium">{row.name}</p>
            <p className="mt-1 text-amber-200">{row.value}</p>
            <p className="mt-2 text-sm text-muted-foreground">{row.why}</p>
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b border-border">
              <th className="w-[28%] py-2 pr-3 font-medium">Setting</th>
              <th className="w-[28%] py-2 pr-3 font-medium">Set to</th>
              <th className="py-2 font-medium">Why</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={`${row.where}-${row.name}`}
                className="border-b border-border/70"
              >
                <td className="py-3 pr-3 align-top font-medium">{row.name}</td>
                <td className="py-3 pr-3 align-top text-amber-200">{row.value}</td>
                <td className="py-3 align-top text-muted-foreground">{row.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Optimizer() {
  const [input, setInput] = useState<SetupInput>(DEFAULT_INPUT);
  const [dpiText, setDpiText] = useState("");
  const [speedText, setSpeedText] = useState("");
  const [padText, setPadText] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const dpiError =
    dpiText.trim() && parsePositiveNumber(dpiText) === null
      ? "Enter a DPI above 0, or leave this blank."
      : null;
  const speedError =
    speedText.trim() &&
    (parsePositiveNumber(speedText) === null ||
      (parsePositiveNumber(speedText) ?? 0) > 100)
      ? "League mouse speed is a number from 1 to 100."
      : null;
  const padError =
    padText.trim() && parsePositiveNumber(padText) === null
      ? "Enter pad width in centimeters, or leave this blank."
      : null;

  const rec = useMemo(() => recommend(input), [input]);

  function update<K extends keyof SetupInput>(key: K, value: SetupInput[K]) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  async function copyCard() {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(formatSettingsCard(input, rec));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError("Clipboard access failed. Select the values and copy them yourself.");
    }
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 overflow-x-clip px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-amber-200">
            <MousePointer2 className="size-5" />
            <span className="text-sm font-medium tracking-[0.18em] uppercase">
              Rift Wrist
            </span>
          </div>
          <h1 className="font-heading max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            League mouse settings for a wrist flick, with acceleration off
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            This page cannot change the mouse on your PC. It gives you the
            numbers to set, then a pad to check last-hits and minimap flicks.
            Start from the preset below. Fill in your current setup only if you
            want the DPI nudged.
          </p>
        </div>
        <Button type="button" onClick={copyCard} className="self-start">
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy settings"}
        </Button>
      </header>

      {copyError ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {copyError}
        </p>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["DPI", String(rec.dpi)],
          ["League mouse speed", String(rec.mouseSpeed)],
          ["Set acceleration", "Off"],
          ["Screen cross", `${rec.cmToCross.toFixed(1)} cm`],
        ].map(([label, value]) => (
          <Card key={label} size="sm">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl text-amber-200">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Your setup</CardTitle>
            <CardDescription>
              Defaults already match a wrist-flick 1080p Windows player. Change
              only what you know.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Operating system</Label>
              <ToggleGroup
                value={[input.os]}
                onValueChange={(value) => {
                  const next = value[0] as OsKind | undefined;
                  if (next) update("os", next);
                }}
                variant="outline"
                className="w-full"
              >
                <ToggleGroupItem value="windows" className="flex-1">
                  Windows
                </ToggleGroupItem>
                <ToggleGroupItem value="mac" className="flex-1">
                  macOS
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="display">Monitor</Label>
              <Select
                value={input.display}
                onValueChange={(value) => {
                  if (value) update("display", value as DisplayKind);
                }}
              >
                <SelectTrigger id="display" className="w-full">
                  <SelectValue>
                    {(value) => DISPLAY_LABEL[value as DisplayKind]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(DISPLAY_LABEL) as DisplayKind[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {DISPLAY_LABEL[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dpi">Current DPI</Label>
              <Input
                id="dpi"
                inputMode="numeric"
                placeholder="Leave blank if unsure"
                value={dpiText}
                aria-invalid={Boolean(dpiError)}
                onChange={(event) => {
                  const next = event.target.value;
                  setDpiText(next);
                  update("currentDpi", parsePositiveNumber(next));
                }}
              />
              {dpiError ? (
                <p className="text-xs text-destructive">{dpiError}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="speed">Current League mouse speed</Label>
              <Input
                id="speed"
                inputMode="numeric"
                placeholder="Default is 50"
                value={speedText}
                aria-invalid={Boolean(speedError)}
                onChange={(event) => {
                  const next = event.target.value;
                  setSpeedText(next);
                  const parsed = parsePositiveNumber(next);
                  update(
                    "currentMouseSpeed",
                    parsed !== null && parsed <= 100 ? parsed : null,
                  );
                }}
              />
              {speedError ? (
                <p className="text-xs text-destructive">{speedError}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pad">Mousepad width (cm)</Label>
              <Input
                id="pad"
                inputMode="decimal"
                placeholder="Optional, e.g. 35"
                value={padText}
                aria-invalid={Boolean(padError)}
                onChange={(event) => {
                  const next = event.target.value;
                  setPadText(next);
                  update("padWidthCm", parsePositiveNumber(next));
                }}
              />
              {padError ? (
                <p className="text-xs text-destructive">{padError}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>How the cursor feels now</Label>
              <Select
                value={input.feel}
                onValueChange={(value) => {
                  if (value) update("feel", value as FeelKind);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {(value) =>
                      ({
                        unknown: "I have not checked yet",
                        "too-slow": "Too slow — I lift to cross",
                        "too-fast": "Too fast — I overshoot minions",
                        "about-right": "About right — keep my DPI",
                      })[value as FeelKind]
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unknown">I have not checked yet</SelectItem>
                  <SelectItem value="too-slow">Too slow — I lift to cross</SelectItem>
                  <SelectItem value="too-fast">Too fast — I overshoot minions</SelectItem>
                  <SelectItem value="about-right">About right — keep my DPI</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <label className="flex items-start gap-3 text-sm">
              <Checkbox
                checked={input.accelerationCurrentlyOn}
                onCheckedChange={(checked) =>
                  update("accelerationCurrentlyOn", checked === true)
                }
              />
              <span>
                Pointer acceleration is still on, or I am not sure. Windows
                calls this Enhance pointer precision.
              </span>
            </label>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-6">
          {rec.warnings.length > 0 ? (
            <div className="space-y-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3">
              {rec.warnings.map((warning) => (
                <p key={warning} className="text-sm text-amber-100">
                  {warning}
                </p>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
              Acceleration is marked off. Apply the DPI and League values, then
              use the flick pad.
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Apply in this order</CardTitle>
              <CardDescription>
                Change the OS first, then the mouse, then League. One layer at a
                time keeps the flick consistent.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="os">
                <TabsList className="mb-4 w-full max-w-full flex-wrap">
                  <TabsTrigger value="os">
                    {input.os === "windows" ? "Windows" : "macOS"}
                  </TabsTrigger>
                  <TabsTrigger value="mouse">Mouse</TabsTrigger>
                  <TabsTrigger value="league">League</TabsTrigger>
                </TabsList>
                <TabsContent value="os">
                  <SettingTable rows={rec.osSteps} />
                </TabsContent>
                <TabsContent value="mouse">
                  <SettingTable rows={rec.mouseSoftware} />
                </TabsContent>
                <TabsContent value="league">
                  <SettingTable rows={rec.league} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why these numbers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              {rec.notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
              <Separator />
              <p>
                League is a cursor game. The useful check is whether one wrist
                flick reaches the far side of the screen and still lets you
                last-hit a caster minion. Pros sit anywhere from 800 to 3200
                DPI; 1600 with mouse speed 50 is the usual starting point.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Check the flick</CardTitle>
            <Badge variant="secondary">After you apply the settings</Badge>
          </div>
          <CardDescription>
            This pad uses your current cursor. It cannot read hardware DPI, so
            treat the score as a feel check after the OS and League changes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FlickPractice />
        </CardContent>
      </Card>
    </div>
  );
}
