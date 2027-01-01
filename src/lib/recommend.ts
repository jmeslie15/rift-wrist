export type OsKind = "windows" | "mac";
export type DisplayKind = "1080p" | "1440p" | "4k" | "ultrawide";
export type FeelKind = "unknown" | "too-slow" | "too-fast" | "about-right";

export type SetupInput = {
  os: OsKind;
  display: DisplayKind;
  currentDpi: number | null;
  currentMouseSpeed: number | null;
  padWidthCm: number | null;
  feel: FeelKind;
  accelerationCurrentlyOn: boolean;
};

export type SettingRow = {
  where: string;
  name: string;
  value: string;
  why: string;
};

export type Recommendation = {
  dpi: number;
  mouseSpeed: number;
  cameraSpeed: number;
  pollingHz: number;
  cmToCross: number;
  notes: string[];
  warnings: string[];
  osSteps: SettingRow[];
  mouseSoftware: SettingRow[];
  league: SettingRow[];
};

const WIDTH: Record<DisplayKind, number> = {
  "1080p": 1920,
  "1440p": 2560,
  "4k": 3840,
  ultrawide: 3440,
};

// Wrist-flick target: one short wrist flick crosses the screen.
// 1600 DPI on 1080p is the League pro median and lands near 3.0 cm.
const TARGET_CM: Record<DisplayKind, number> = {
  "1080p": 3.05,
  "1440p": 3.6,
  "4k": 3.4,
  ultrawide: 3.5,
};

const DPI_STEPS = [
  400, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2400, 2800, 3200, 3600, 4000,
  4500, 5000,
];

export const DISPLAY_LABEL: Record<DisplayKind, string> = {
  "1080p": "1920 × 1080",
  "1440p": "2560 × 1440",
  "4k": "3840 × 2160",
  ultrawide: "3440 × 1440 ultrawide",
};

function snapDpi(value: number): number {
  const clamped = Math.min(5000, Math.max(400, value));
  return DPI_STEPS.reduce((best, step) =>
    Math.abs(step - clamped) < Math.abs(best - clamped) ? step : best,
  );
}

export function cmToCross(widthPx: number, dpi: number): number {
  return (widthPx / dpi) * 2.54;
}

export function parsePositiveNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
}

export function recommend(input: SetupInput): Recommendation {
  const width = WIDTH[input.display];
  let dpi = snapDpi(width / (TARGET_CM[input.display] / 2.54));

  if (input.padWidthCm !== null && input.padWidthCm < 28) {
    dpi = snapDpi(dpi * 1.15);
  } else if (input.padWidthCm !== null && input.padWidthCm >= 45) {
    dpi = snapDpi(dpi * 0.9);
  }

  if (input.currentDpi && input.feel === "about-right") {
    dpi = snapDpi(input.currentDpi);
  } else if (input.currentDpi && input.feel === "too-slow") {
    dpi = snapDpi(Math.max(input.currentDpi, dpi) * 1.2);
  } else if (input.currentDpi && input.feel === "too-fast") {
    dpi = snapDpi(Math.min(input.currentDpi, dpi) * 0.85);
  }

  const mouseSpeed = 50;
  const cameraSpeed = 50;
  const travel = cmToCross(width, dpi);

  const notes = [
    "Keep League mouse speed at 50 and change DPI on the mouse. The in-game slider is not a clean multiplier.",
    "A wrist flick should reach the far side of the screen without lifting the mouse.",
    `At ${dpi} DPI on ${DISPLAY_LABEL[input.display]}, crossing the screen takes about ${travel.toFixed(1)} cm of mouse travel.`,
    "Leave these numbers alone for at least ten games so your wrist can learn the distance.",
  ];

  const warnings: string[] = [];
  if (input.accelerationCurrentlyOn) {
    warnings.push(
      "Turn pointer acceleration off first. Tuning DPI while acceleration is on will not stick.",
    );
  }
  if (travel < 2.2) {
    warnings.push(
      "This travel is very short. If last-hits feel twitchy, drop one DPI step.",
    );
  }
  if (travel > 6.5) {
    warnings.push(
      "This travel is long for a wrist flick. Raise DPI until you can reach the minimap without lifting.",
    );
  }
  if (input.currentMouseSpeed && input.currentMouseSpeed !== 50) {
    warnings.push(
      `Your current League mouse speed is ${input.currentMouseSpeed}. Reset it to 50, then use the DPI below.`,
    );
  }

  const osSteps: SettingRow[] =
    input.os === "windows"
      ? [
          {
            where: "Windows",
            name: "Enhance pointer precision",
            value: "Off",
            why: "This is Windows mouse acceleration. League uses the Windows cursor, so this setting changes every click.",
          },
          {
            where: "Windows",
            name: "Pointer speed",
            value: "6 / 11 (middle notch)",
            why: "Only the middle notch is 1:1. Other notches drop or invent mouse counts.",
          },
          {
            where: "Windows",
            name: "How to open it",
            value: "Win+R, then main.cpl → Pointer Options",
            why: "The Control Panel slider is the one that matters. The Windows 11 Settings slider is a different control.",
          },
        ]
      : [
          {
            where: "macOS",
            name: "Mouse Pointer Acceleration",
            value: "Off",
            why: "System Settings → Mouse → Advanced. macOS acceleration is on by default.",
          },
          {
            where: "macOS",
            name: "Tracking speed",
            value: "Middle of the slider",
            why: "Tune DPI after acceleration is off, then leave tracking speed alone.",
          },
          {
            where: "macOS",
            name: "Hot Corners and Shake to locate",
            value: "Off",
            why: "Riot flags both as League client problems on Mac. Hot Corners live under Desktop & Dock.",
          },
        ];

  const mouseSoftware: SettingRow[] = [
    {
      where: "Mouse software",
      name: "DPI stages",
      value: `${dpi} only`,
      why: "One stage stops a stray DPI button from changing your flick mid-fight.",
    },
    {
      where: "Mouse software",
      name: "Polling rate",
      value: "1000 Hz",
      why: "League clicks and camera pans do not need 4000–8000 Hz, and higher rates cost wireless battery.",
    },
    {
      where: "Mouse software",
      name: "Angle snapping / prediction",
      value: "Off",
      why: "Snapping pulls the cursor off the line your wrist actually drew.",
    },
    {
      where: "Mouse software",
      name: "Onboard acceleration",
      value: "Off",
      why: "Some mouse suites add their own acceleration on top of the OS.",
    },
  ];

  const league: SettingRow[] = [
    {
      where: "League",
      name: "Mouse speed",
      value: "50",
      why: "Esc → Game → Controls. Default 50 is the median pro value. Change DPI instead of this slider.",
    },
    {
      where: "League",
      name: "Camera move speed (Mouse)",
      value: "50",
      why: "Match camera pan to cursor speed so edge flicks and camera moves feel like the same hand.",
    },
    {
      where: "League",
      name: "Enable smooth camera",
      value: "Off",
      why: "Smooth camera adds acceleration to the pan. Constant speed is easier to predict with a wrist flick.",
    },
    {
      where: "League",
      name: "Default camera mode",
      value: "Free",
      why: "Unlocked camera lets you flick to the fight, the minimap, and back.",
    },
    {
      where: "League",
      name: "Attack move on cursor",
      value: "On",
      why: "Kiting clicks land on the unit nearest the cursor, which forgives a slightly short wrist flick.",
    },
    {
      where: "League",
      name: "Use movement prediction",
      value: "On",
      why: "Keeps move commands stable when ping spikes. Leave it on.",
    },
  ];

  return {
    dpi,
    mouseSpeed,
    cameraSpeed,
    pollingHz: 1000,
    cmToCross: travel,
    notes,
    warnings,
    osSteps,
    mouseSoftware,
    league,
  };
}

export function formatSettingsCard(
  input: SetupInput,
  rec: Recommendation,
): string {
  const lines = [
    "Rift Wrist — League of Legends mouse setup",
    "Playstyle: wrist flick, no pointer acceleration",
    "",
    `Display: ${DISPLAY_LABEL[input.display]}`,
    `OS: ${input.os === "windows" ? "Windows" : "macOS"}`,
    `DPI: ${rec.dpi}`,
    `League mouse speed: ${rec.mouseSpeed}`,
    `Camera move speed: ${rec.cameraSpeed}`,
    `Polling: ${rec.pollingHz} Hz`,
    `Screen cross: ~${rec.cmToCross.toFixed(1)} cm`,
    "",
    ...rec.osSteps.map((row) => `${row.name}: ${row.value}`),
    ...rec.mouseSoftware.map((row) => `${row.name}: ${row.value}`),
    ...rec.league.map((row) => `${row.name}: ${row.value}`),
  ];
  return lines.join("\n");
}

export const DEFAULT_INPUT: SetupInput = {
  os: "windows",
  display: "1080p",
  currentDpi: null,
  currentMouseSpeed: null,
  padWidthCm: null,
  feel: "unknown",
  accelerationCurrentlyOn: true,
};
