<div align="center">

<img src="icon.png" width="112" alt="Hydrate icon: a cheerful puppy peeking over blue water, with a command prompt symbol below">

# Hydrate: Drink Water Reminder & Coding Pet for VS Code

**The drink water reminder with a personality: a cute animated pet pops into your editor to help you stay hydrated, take a break and stay healthy while you code.**

[![Version](https://img.shields.io/visual-studio-marketplace/v/deepugnair.hydrate-reminder-animated?label=VS%20Code%20Marketplace&color=0e7bd6)](https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated)
[![Installs](https://img.shields.io/visual-studio-marketplace/i/deepugnair.hydrate-reminder-animated?color=2ea44f)](https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated)
[![Rating](https://img.shields.io/visual-studio-marketplace/r/deepugnair.hydrate-reminder-animated?color=f5a623)](https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated&ssr=false#review-details)
[![GitHub stars](https://img.shields.io/github/stars/deepu-g-nair/hydrate-water-reminder-vscode-extension?style=flat&logo=github)](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension/blob/HEAD/LICENSE)

**[Install from the Marketplace](https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated)** ·
**[GitHub](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension)** ·
**[Report a bug](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension/issues/new?labels=bug)** ·
**[Request a feature](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension/issues/new?labels=enhancement)**

<a href="https://buymeacoffee.com/deepugnair"><img src="docs/coffee.png" width="600" alt="Enjoying Hydrate? Water for you, coffee for me. Buy me a coffee"></a>

![Hydrate in action: a puppy sprouts out of the ground in the code editor, says good morning and reminds you to drink water](docs/demo.gif)

</div>

Long coding sessions make it easy to forget to drink water. **Hydrate** is a free **water reminder** and **break reminder** for Visual Studio Code, and a **coding pet** too. Instead of yet another plain notification, a puppy, cat, panda or another animated friend walks, slides, bounces or sprouts right into your code editor, holds up a glass of water and waits until you have had a sip. You keep typing the whole time.

## ✨ Features

- 🐶 **Ten adorable coding pets:** Dog (the puppy in our logo), Cat, Baby Elephant, Rabbit, Panda, Bear, Fox, Penguin, Koala and Tiger, with a polished 3D-style look.
- 🎬 **Ten fun entrances:** walk in, slip on a wet floor, bounce, drop from the sky, sprout from the ground, roll in like a ball, float down with a balloon, sprint in from far away, appear in a puff of smoke, or peek round the corner first. Get a surprise every time, or pick your favourite.
- ☀️ **A warm welcome every day:** your first reminder of the day greets you (good morning, happy Friday and more).
- 💬 **80+ fun, motivating messages**, from friendly nudges to developer jokes, plus a little celebration when you have had your drink. Or write your own.
- ⏰ **Hydration reminders on your schedule:** every 15, 30, 45, 60 or 90 minutes, or any interval you like. Pause, resume and see the countdown in the status bar.
- 🔔 **Never miss a break:** the character waits patiently until you answer, and you also get a system notification if you are working in another app.
- 🔊 **Soft arrival sounds** in five styles (Warm, Modern, Elegant, Water, Minimal), or none at all.
- 🪶 **Lightweight and out of your way:** clicks pass straight through the character, it costs next to nothing while waiting, and there are no extra windows or background apps.
- 🖥️ **Works everywhere VS Code does:** Windows, macOS and Linux, including remote SSH, WSL and dev containers.

![All ten characters: Baby Elephant, Cat, Dog, Rabbit, Panda, Bear, Fox, Penguin, Koala and Tiger](docs/characters.png)

## 📦 Install

**In VS Code (easiest)**

1. Open the Extensions view: `Ctrl+Shift+X` (Mac: `Cmd+Shift+X`).
2. Search for **Hydrate water reminder**.
3. Click **Install**.

**From the Marketplace website:** open the [Hydrate page](https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated) and click **Install**.

**From the command line**

```
code --install-extension deepugnair.hydrate-reminder-animated
```

**From a `.vsix` file:** download it from [GitHub Releases](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension/releases), then in the Extensions view open the `…` menu and choose **Install from VSIX…**.

## 🚀 Getting started

The countdown starts as soon as Hydrate is installed. Look for **💧 30m** at the right of the status bar: that is the time until your next water break.

To meet your buddy right away, open any code file, press `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`) and run **Water Reminder: Test Reminder**.

When the character appears:

- Click **💧 I've had a drink!** in the status bar (or press `Ctrl+Alt+D`) once you have had some water.
- Click **✕ Dismiss** (or press `Ctrl+Alt+X`) to send it away without drinking.

## 🎨 Make it yours

Click **💧** in the status bar for a quick menu, or use these commands from the Command Palette:

| Command | What it does |
|---|---|
| Water Reminder: Change Character | Choose your buddy |
| Water Reminder: Change Animation | "Surprise me", or one fixed style for arriving and leaving |
| Water Reminder: Change Sound | Hear and pick a sound style, or turn sound off |
| Water Reminder: Set Interval | Choose how often you are reminded |
| Water Reminder: Preview Character | Try a character and animation without saving |
| Water Reminder: Test Reminder | Show a reminder now |
| Water Reminder: Pause / Resume | Take a break from reminders |
| Water Reminder: Reset Timer | Start the countdown again |
| Water Reminder: Start | Turn reminders on |
| Water Reminder: Open Settings | See every option |

## ⚙️ Settings

Search for "Water Reminder" in Settings (`Ctrl+,`, Mac: `Cmd+,`).

| Setting | What it controls | Default |
|---|---|---|
| Enabled | Reminders on or off | On |
| Interval Minutes | Minutes between reminders (1 to 1440) | 30 |
| Auto Close | Off: the character stays until you answer. On: it leaves by itself | Off |
| Display Seconds | How long it waits when Auto Close is on | 20 |
| Character | One of the ten buddies | Dog |
| Entry Animation | Random, or one of the ten styles | Random |
| Exit Animation | Automatic (leaves the way it came), or one fixed style | Automatic |
| Random Pool | Which styles Random may pick from | All ten |
| Size | Small, Medium or Large | Medium |
| Speed | Slow, Normal or Fast | Normal |
| Messages | Your own reminder messages | Built-in messages |
| Welcome Message | Greet you on the first reminder of each day | On |
| Sound | Play a short sound when the character arrives | On |
| Sound Style | Warm, Modern, Elegant, Water or Minimal | Warm |
| System Notification | Notify you when you are in another application | On |
| Render Mode | Floating or Inline (see Troubleshooting) | Floating |

### Custom messages

Add your own lines in `settings.json`. One is picked at random each time. Keep each under 90 characters so it fits in the speech bubble.

```json
"waterReminder.messages": [
  "Water. Now. Please.",
  "Your future self says thanks for drinking."
]
```

## 💡 Good to know

- The next countdown starts when you answer a reminder, so reminders never pile up, even after your computer has been asleep. The countdown also survives a window reload.
- **The character appears in a code file.** VS Code only lets extensions draw inside code editors. If an extension page, Settings or a preview is in front, the character uses a code file shown in another split group; if there is none, the reminder waits (the status bar button and system notification still work).
- **Short files:** when there is not enough room for the character to stand at the bottom, it hangs from the top of the editor so it is always fully visible.
- **Several VS Code windows:** you get one reminder, in the window you are working in. Answer it once and every window restarts its countdown together.
- **System notifications** follow your operating system's rules, so they are hidden while Do Not Disturb or Focus is on. On Windows they are labelled "Windows PowerShell" and on macOS "Script Editor", because those built-in tools send them.

## ❓ FAQ

**How do I get VS Code to remind me to drink water?**
Install Hydrate. The countdown starts by itself, and every 30 minutes your pet appears in the editor to remind you to have some water. To change how often, run **Water Reminder: Set Interval**.

**Is Hydrate free?**
Yes, completely free and open source under the MIT license.

**Will it slow down VS Code?**
No. The animation is drawn by VS Code itself, the extension does no work while the character moves, and a waiting character becomes a still picture between its little waves.

**Can I use it as a break reminder?**
Yes. Set the interval you like and use each reminder as a cue to stand up, stretch and rest your eyes as well as drink water. You can write your own messages too.

**Does it work on Windows, macOS and Linux?**
Yes, plus VS Code remote windows (SSH, WSL, containers) and Restricted Mode.

**Can I turn off the sound or the notifications?**
Yes: turn off **Sound** or **System Notification** in Settings, or run **Water Reminder: Change Sound** and pick **No sound**.

## 🛠️ Troubleshooting

**The character disappears when I scroll sideways.**
It stays at the start of the lines, because VS Code does not tell extensions about sideways scrolling. Scroll back to the left to see it, or turn on word wrap (**View → Word Wrap**, or `Alt+Z` / Mac: `Option+Z`).

**The character does not appear in the corner, or looks out of place.**
Change **Render Mode** to **Inline** in Settings. The character then stands at the end of the last visible line.

**No reminders are showing.**
Check that the status bar shows a countdown and not "off" or "paused". Run **Water Reminder: Start** to turn reminders back on.

**No sound.**
Check your system volume and that **Sound** is on. Sound uses a player built into your operating system (PowerShell on Windows, `afplay` on macOS, `paplay` or `aplay` on Linux). On a locked-down work computer these may be blocked; the reminder itself still works.

**No system notification.**
Notifications only appear when no VS Code window is in front. Check that notifications are allowed in your operating system settings and that Do Not Disturb is off. On Linux, `notify-send` must be installed.

## 🤝 Feedback and contributing

Hydrate is open source. Ideas, bug reports and new characters are very welcome.

- ⭐ **Enjoying Hydrate?** [Star it on GitHub](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension) and [leave a review on the Marketplace](https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated&ssr=false#review-details). It really helps other developers find it.
- ☕ **Want to support it?** [Buy me a coffee](https://buymeacoffee.com/deepugnair). Hydrate stays free either way.
- 🐞 [Report a bug](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension/issues/new?labels=bug) or 💡 [suggest a feature](https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension/issues/new?labels=enhancement).
- 🧑‍💻 Want to build it yourself or add a character? See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## 📄 License

[MIT](LICENSE) © Deepu G Nair

**Stay hydrated, happy coding! 💧**
