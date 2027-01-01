# Rift Wrist: League of Legends Mouse Settings for Wrist Flick Players

Rift Wrist is a League of Legends mouse settings tool for players who aim with the wrist and want pointer acceleration off. It recommends DPI, Windows or macOS pointer settings, mouse-software options, and League client values, then gives you a flick pad to check last-hits and minimap clicks.

Live app: [https://rift-wrist.apps.grok.bot](https://rift-wrist.apps.grok.bot)

League is a cursor game. The useful check is whether one wrist flick reaches the far side of the screen and still lets you last-hit a caster minion. Copying a pro's DPI without their in-game mouse speed is how people end up lifting the mouse in lane or overshooting every minion.

## Recommended League of Legends mouse settings

These are the starting values for a wrist-flick setup with acceleration disabled.

| Setting | Recommended value | Why it matters |
| --- | --- | --- |
| DPI | 1600 on 1080p | About 3.0 cm of mouse travel crosses a 1920-wide screen |
| DPI on 1440p | 1800 | Keeps the same wrist flick on a wider display |
| DPI on 4K | 2800 | Same idea at 3840 pixels across |
| DPI on 3440 ultrawide | 2400 | Extra width without a full arm sweep |
| League mouse speed | 50 | Default slider. Change DPI instead of this value |
| Camera move speed | 50 | Edge panning stays in the same hand as the cursor |
| Polling rate | 1000 Hz | Enough for clicks and camera pans in League |
| Windows pointer speed | 6 / 11 | The middle notch is the 1:1 setting |
| Enhance pointer precision | Off | This is Windows mouse acceleration |
| macOS pointer acceleration | Off | System Settings → Mouse → Advanced |

Pros sit anywhere from 800 to 3200 DPI. 1600 with mouse speed 50 is the usual wrist-flick starting point, not a rank requirement.

## Why pointer acceleration hurts League

Enhance pointer precision, and the macOS pointer acceleration toggle, change how far the cursor travels based on how fast you move the mouse. A slow last-hit and a fast flick then cover different distances for the same hand motion. Wrist players feel that immediately: the minimap click lands short, or the next auto attack lands on a minion.

Turn acceleration off first. Tuning DPI while acceleration is still on will not stick.

## How to apply the settings

Close League before editing config files.

### Windows

1. Press `Win+R`, type `main.cpl`, and open **Pointer Options**.
2. Uncheck **Enhance pointer precision**.
3. Set pointer speed to the middle notch, **6 / 11**.
4. In mouse software, keep one DPI stage, 1000 Hz polling, and angle snapping off.
5. In League, press `Esc` → **Game**. Set mouse speed to 50. Set camera move speed to 50. Turn **Enable smooth camera** off.

PowerShell, no admin prompt required:

```powershell
Set-ItemProperty 'HKCU:\Control Panel\Mouse' MouseSpeed 0
Set-ItemProperty 'HKCU:\Control Panel\Mouse' MouseThreshold1 0
Set-ItemProperty 'HKCU:\Control Panel\Mouse' MouseThreshold2 0
Set-ItemProperty 'HKCU:\Control Panel\Mouse' MouseSensitivity 10
```

### macOS

1. Open **System Settings → Mouse → Advanced** and turn off **Pointer acceleration**.
2. Leave tracking speed near the middle, then tune DPI if you use an external mouse.
3. Turn off **Shake mouse pointer to locate**. Riot flags that setting as a League client problem on Mac.

```bash
defaults write NSGlobalDomain com.apple.mouse.linear -bool true
```

### League config values

In `game.cfg`, in-game mouse speed 50 is stored as `GameMouseSpeed=10`. Camera move speed 50 is `MapScrollSpeed=0.5000`.

| Client slider | File key | Value for this preset |
| --- | --- | --- |
| Mouse speed 50 | `GameMouseSpeed` | `10` |
| Camera move speed 50 | `MapScrollSpeed` | `0.5000` |
| Attack move on cursor | `EnableTargetedAttackMove` | `1` |
| Use movement prediction | `PredictMovement` | `1` |

Windows config path: `C:\Riot Games\League of Legends\Config\game.cfg`

Mac config path: `/Applications/League of Legends.app/Contents/LoL/Config/game.cfg`

## What the app does

- Starts from the wrist-flick preset above
- Nudges DPI from monitor size, pad width, and whether the cursor feels too slow or too fast
- Lists Windows, macOS, mouse-software, and League steps in apply order
- Includes a flick pad for last-hit clicks, champion clicks, and minimap flicks

The app cannot change the mouse on your computer. It gives you the numbers and a way to check the feel after you apply them.

## Tune after ten games

Leave the new DPI alone for about ten games.

- Overshooting caster minions: drop DPI by 100
- Lifting the mouse to reach the minimap: raise DPI by 100
- Camera pans that feel disconnected from the cursor: keep camera move speed near mouse speed

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by the dev server. Use `npm run build` to confirm a production build.

## FAQ

### What DPI should a wrist player use in League of Legends?

Start at 1600 DPI on 1080p with League mouse speed 50. Raise it if one wrist flick cannot cross the screen. Lower it if last-hits feel twitchy.

### Should League mouse speed stay at 50?

Yes, as a starting point. The in-game slider is not a clean multiplier. Change DPI on the mouse when you can.

### Does League of Legends use raw input?

League uses the operating system cursor. Windows pointer speed and Enhance pointer precision change every click in game. Set pointer speed to 6/11 and turn acceleration off.

### Is 1000 Hz polling enough for League?

Yes. League cares more about click accuracy and camera movement than 4000 Hz or 8000 Hz polling.
