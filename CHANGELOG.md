# Changelog

## 0.4.1

- **New name:** Hydrate is now "Hydrate: Drink Water Reminder & Coding Pet", so it is easier to find. Your settings and commands stay the same.
- **New logo.** The puppy now peeks over the water, in a cleaner look that is easier to recognise at small sizes.
- Fixed: reloading or closing VS Code while a reminder was waiting restarted the whole countdown. The reminder now comes back when VS Code opens again.
- You can now support Hydrate with a coffee, from the README or the Sponsor link on its Marketplace page.

Your settings are not reset by this update.

## 0.4.0

- **A warm welcome every day.** Your first reminder of the day now greets you, with messages that suit the time of day (good morning, happy Friday and more). Turn it off with the **Welcome Message** setting.
- **New messages.** 40 reminders and 25 cheers, rewritten to be more fun and motivating.
- **Sound in step with the character.** On Windows the sound could arrive a few seconds late; it now plays the moment the character appears.
- **Quieter goodbyes.** The character now leaves without a sound.
- **New name and icon:** Hydrate is now "Hydrate: Water Reminder & Coding Pet", with a new puppy mascot icon.
- **The puppy is the new default buddy**, to match the icon. If you picked a character yourself, it is kept; switch any time with **Water Reminder: Change Character**.
- New README with a demo, character gallery and FAQ, plus links to the GitHub repository and issue tracker.

Your settings are not reset by this update.

## 0.3.1

- **Fully visible in short files.** In a file with only a few lines, the character used to be cut off at the top. It now hangs from the top of the editor when there is not enough room to stand at the bottom.
- **Split editors.** When an extension page, Settings or a preview is in front, the character now appears in a code file shown in another split group. If no code file is in view, the reminder waits as before.
- **Startup.** A reminder that is due when VS Code opens now waits until VS Code has finished loading (about 10 seconds), so "I've had a drink!" responds straight away.
- The character no longer appears inside the Output panel, notebook cells or other small text boxes.
- Fixed: answering a reminder right after switching files could leave a frozen copy of the character on screen for a moment.
- Known limit: the character stays at the start of the lines when you scroll sideways, because VS Code does not tell extensions about sideways scrolling. Turning on word wrap avoids this.

Your settings are not reset by this update.

## 0.3.0

- **3D-style look.** Characters are now shaded and rounded, cast a soft shadow on the ground, turn their heads to look around, and can move in depth.
- **Four new characters:** Fox, Penguin, Koala and Tiger.
- **Five new ways to arrive:** roll in like a ball, float down with a balloon, run in from far away, appear in a puff of smoke, and peek round the edge. Each has a matching way to leave.
- **A different style every time.** Random is the new default. To always use one style, pick it with **Water Reminder: Change Animation**. You can also trim the list Random picks from (Random Pool).
- **It waits for you.** The character now stays until you click "I've had a drink!" or Dismiss, and gives a small wave, hop or twirl every so often. Turn on **Auto Close** in Settings for the old behaviour.
- **Sound.** A soft chime when the character arrives and when it leaves, in five styles (Modern, Elegant, Warm, Water, Minimal). Run **Water Reminder: Change Sound** to hear them and pick one, or to turn sound off.
- **System notification.** If a reminder is due while you are working in another application, you also get a notification from your operating system. Turn it off with the **System Notification** setting.
- **Several VS Code windows now share one reminder.** It appears in the window you are using; answering it once restarts the countdown everywhere. Pause, Resume and Reset apply to all windows.
- Works in Restricted Mode and in remote windows (SSH, WSL, containers).

**Your settings start fresh.** Because so many defaults changed, the first time this version runs it resets your saved Water Reminder settings to the new defaults and shows a short notice. This happens once; anything you change afterwards is kept. Settings saved for a single workspace are not touched.

## 0.2.0

- The default animation is now Slide: your friend slips in and slips away. Change it any time with **Water Reminder: Change Animation**.
- After you click "I've had a drink!", the character now cheers you on with one of 15 different messages, picked at random.

If you already chose an animation yourself, your choice is kept.

## 0.1.0

- First release.
