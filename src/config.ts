/** Settings model + validation (pure: no VS Code imports). */
import { CHARACTERS, DEFAULT_CHARACTER } from './characters';
import { ENTRIES, Entry, ENTRY_SETTINGS, EntrySetting, EXITS, ExitSetting, Size, Speed } from './render/animations';

export type RenderMode = 'floating' | 'inline';
export type SoundStyle = 'modern' | 'elegant' | 'warm' | 'water' | 'minimal';
export const SOUND_STYLES: readonly SoundStyle[] = ['modern', 'elegant', 'warm', 'water', 'minimal'];

export interface Settings {
  enabled: boolean;
  intervalMinutes: number;
  /** false: the character stays until the user answers. true: it leaves after displaySeconds. */
  autoClose: boolean;
  displaySeconds: number;
  character: string;
  /** 'random' picks a different style from randomPool each time. */
  entryAnimation: EntrySetting;
  exitAnimation: ExitSetting;
  randomPool: Entry[];
  size: Size;
  speed: Speed;
  messages: string[];
  /** The first reminder of each day is a welcome message. */
  welcomeMessage: boolean;
  sound: boolean;
  soundStyle: SoundStyle;
  systemNotification: boolean;
  renderMode: RenderMode;
}

export const DEFAULT_MESSAGES: readonly string[] = [
  "Hey superstar! Time for a water break 💧",
  "Hydrate now, crush bugs later. Deal? 💪",
  "Your brain is 75% water. Time for a top-up! 🧠",
  "Pause the code. Grab some H₂O! 🚰",
  "Coffee is not water. Nice try though ☕",
  "Great code needs a great coder. Drink up!",
  "Plot twist: the bug was dehydration all along.",
  "git commit -m \"drank water\". Make it true!",
  "You're doing amazing. Stay amazing: sip some water!",
  "Water break! Your future self says thanks 🙌",
  "Refuel time! Even rockets need fuel 🚀",
  "Sip happens. Make it water 💧",
  "Hydrated devs ship faster. Science-ish 🧪",
  "One glass of water = +10 focus points ✨",
  "Achievement waiting: drink a glass of water 🏆",
  "Stretch, sip, smile. Then back to greatness!",
  "Hey you! Yes, you. Water. Now. Please 😄",
  "Small sip for you, giant leap for your focus 🌊",
  "Stack Overflow can wait. Your water can't.",
  "Refresh the page? Refresh yourself first! 🔄",
  "Even your laptop has a cooling system. Drink!",
  "Ctrl+S your code. Ctrl+Sip your water 💧",
  "Debugging tip #1: drink some water.",
  "Hydration: the best productivity hack there is.",
  "Water you waiting for? Go grab a glass! 😉",
  "Glass half empty? Fill it up and drink it!",
  "Keep calm and hydrate on 💙",
  "Every great feature starts with a sip of water.",
  "Ship it! By 'it' I mean water. Into your mouth.",
  "Tabs or spaces? Wrong question. It's water.",
  "Your brain is throwing warnings: low on water!",
  "Quick break! Water first, world domination next.",
  "Be like a plant: drink water and grow 🌱",
  "Breaking news: you deserve a water break 📰",
  "Still ignoring me? Bold move for a thirsty coder.",
  "Ready, set, sip! 🏁",
  "Your code is flowing. Keep your water flowing too!",
  "Level up your energy: one glass of water ⬆️",
  "No water, no flow. Go get some! 🌊",
  "You've earned a sip. Go on, treat yourself 🥤",
];

/** Shown, at random, when the user says they have had a drink. */
export const ACK_MESSAGES: readonly string[] = [
  "Yay! Stay hydrated! 🎉",
  "Hydration level: legendary! Carry on 🚀",
  "That's the spirit! Now go crush that bug 💪",
  "Refreshed and ready. The code doesn't stand a chance.",
  "Proud of you! See you at the next sip 💙",
  "Achievement unlocked: Hydration Hero 🏆",
  "Glug glug hooray! Back to greatness.",
  "Look at you, taking care of yourself. Love it!",
  "Water in, brilliance out. Science! 🧪",
  "Your kidneys just left you a 5-star review ⭐",
  "One step closer to being a houseplant with skills 🌱",
  "Well done! Future you says thanks 🙌",
  "Top-tier hydrating. Truly elite stuff.",
  "That was the best commit you made today ✅",
  "+10 focus, +10 energy, +100 awesome ✨",
  "You're on a roll! Keep that streak going 🔥",
  "Brain cells rebooted. Let's goooo! ⚡",
  "High five! ✋ Your body thanks you.",
  "Bug-fixing mode: fully charged 🔋",
  "Hydrated and unstoppable. Go get 'em!",
  "That's how champions code 🏅",
  "Nice! Now you AND your code are flowing 🌊",
  "Mission complete. Next stop: greatness 🚀",
  "Cheers to you! 🥂 Keep shining.",
  "You make healthy look easy. Back to it! 😎",
];

/**
 * The first reminder of each day greets the user. Picked by the local time of
 * day, plus a few extras for Mondays, Fridays and weekends.
 */
export const WELCOME_MESSAGES = {
  morning: [
    "Good morning, superstar! ☀️ Start the day with a glass of water.",
    "Rise and shine, coder! 🌅 First commit of the day: water.",
    "Morning! ☀️ Before the first bug, the first sip.",
    "Hello, sunshine! New day, new code. Water first? 💧",
  ],
  afternoon: [
    "Good afternoon! 👋 Great to see you. Water break to start?",
    "Hey there, welcome! ☀️ Let's kick off with a sip of water.",
    "Welcome back! 🙌 Fresh session, fresh glass of water.",
  ],
  evening: [
    "Good evening! 🌆 Let's start this session with some water.",
    "Evening, coder! 🌇 A glass of water before the next feature?",
    "Hey, welcome! ✨ Evening coding? Water first, then magic.",
  ],
  night: [
    "Burning the midnight oil? 🌙 Don't forget your water!",
    "Hello, night owl! 🦉 Hydrate before you debug.",
    "Late-night session? ✨ Let's start with some water.",
  ],
  monday: [
    "Happy Monday! 💪 New week, fresh start. Water first?",
  ],
  friday: [
    "Happy Friday! 🎉 Finish the week strong: grab some water.",
  ],
  weekend: [
    "Weekend coding? Respect! 😎 Start with a glass of water.",
  ],
} as const;

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

export function dayPart(d: Date): DayPart {
  const h = d.getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 22) return 'evening';
  return 'night';
}

/** Local calendar day, e.g. "2026-12-08". A new value means a new day. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** A welcome message that suits the time and day. */
export function pickWelcome(d: Date, random: () => number = Math.random): string {
  const pool: string[] = [...WELCOME_MESSAGES[dayPart(d)]];
  const day = d.getDay();
  if (day === 1) pool.push(...WELCOME_MESSAGES.monday);
  if (day === 5) pool.push(...WELCOME_MESSAGES.friday);
  if (day === 0 || day === 6) pool.push(...WELCOME_MESSAGES.weekend);
  return pool[Math.floor(random() * pool.length) % pool.length];
}

/** Longest message the speech bubble shows without cutting it off (3 lines). */
export const MAX_MESSAGE_LENGTH = 90;

export const INTERVAL_PRESETS: readonly number[] = [15, 30, 45, 60, 90];

export const DEFAULTS: Settings = {
  enabled: true, intervalMinutes: 30, autoClose: false, displaySeconds: 20, character: DEFAULT_CHARACTER,
  entryAnimation: 'random', exitAnimation: 'auto', randomPool: [...ENTRIES],
  size: 'medium', speed: 'normal', messages: [], welcomeMessage: true, sound: true, soundStyle: 'warm', systemNotification: true, renderMode: 'floating',
};

export const SETTING_KEYS = Object.keys(DEFAULTS) as (keyof Settings)[];

const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

const num = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);

/** Turn whatever is in settings.json into safe values. Never throws. */
export function normalize(raw: Partial<Record<keyof Settings, unknown>>): Settings {
  const messages = Array.isArray(raw.messages)
    ? raw.messages.filter((m): m is string => typeof m === 'string').map((m) => m.trim()).filter((m) => m.length > 0).map((m) => m.slice(0, 120))
    : [];
  const pool = Array.isArray(raw.randomPool)
    ? [...new Set(raw.randomPool.filter((e): e is Entry => typeof e === 'string' && (ENTRIES as readonly string[]).includes(e)))]
    : [];
  return {
    enabled: bool(raw.enabled, DEFAULTS.enabled),
    intervalMinutes: num(raw.intervalMinutes, 1, 24 * 60, DEFAULTS.intervalMinutes),
    autoClose: bool(raw.autoClose, DEFAULTS.autoClose),
    displaySeconds: num(raw.displaySeconds, 3, 600, DEFAULTS.displaySeconds),
    character: oneOf(raw.character, CHARACTERS.map((c) => c.id), DEFAULTS.character),
    entryAnimation: oneOf(raw.entryAnimation, ENTRY_SETTINGS, DEFAULTS.entryAnimation),
    exitAnimation: oneOf(raw.exitAnimation, EXITS, DEFAULTS.exitAnimation),
    randomPool: pool.length ? pool : [...ENTRIES],
    size: oneOf<Size>(raw.size, ['small', 'medium', 'large'], DEFAULTS.size),
    speed: oneOf<Speed>(raw.speed, ['slow', 'normal', 'fast'], DEFAULTS.speed),
    messages,
    welcomeMessage: bool(raw.welcomeMessage, DEFAULTS.welcomeMessage),
    sound: bool(raw.sound, DEFAULTS.sound),
    soundStyle: oneOf(raw.soundStyle, SOUND_STYLES, DEFAULTS.soundStyle),
    systemNotification: bool(raw.systemNotification, DEFAULTS.systemNotification),
    renderMode: oneOf<RenderMode>(raw.renderMode, ['floating', 'inline'], DEFAULTS.renderMode),
  };
}

/** Pick a reminder message, avoiding an immediate repeat when possible. */
export function pickMessage(s: Settings, previous?: string, random: () => number = Math.random): string {
  return pickFrom(s.messages.length ? s.messages : DEFAULT_MESSAGES, previous, random);
}

/** Pick a celebration message for the acknowledgement, avoiding an immediate repeat. */
export function pickAckMessage(previous?: string, random: () => number = Math.random): string {
  return pickFrom(ACK_MESSAGES, previous, random);
}

function pickFrom(pool: readonly string[], previous: string | undefined, random: () => number): string {
  const choices = pool.length > 1 ? pool.filter((m) => m !== previous) : pool;
  return choices[Math.floor(random() * choices.length) % choices.length];
}

export function formatRemaining(ms: number): string {
  const totalMin = Math.ceil(ms / 60_000);
  if (totalMin < 1) return '<1m';
  if (totalMin < 60) return `${totalMin}m`;
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}
