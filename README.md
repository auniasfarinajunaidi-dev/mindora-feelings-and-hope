# Mindora Feelings And Hope

Build this as an iPhone and Android app:

Build an award-winning, ultra-aesthetic, calm, mobile-first mental health web app named "MINDORA".

Design Vibe & Visual Direction (Make it look STUNNING & PREMIUM):
- Inspiration: Apple Design Award winners, Calm, Linear's polish, and organic Japanese minimalism (Wabi-sabi).
- Surface & Depth: Use soft organic gradients, subtle glassmorphism (frosted glass nav bar and floating cards with backdrop-blur-xl), ultra-soft ambient shadows (shadow-[0_8px_30px_rgb(0,0,0,0.04)]), and generous 24px–32px border radius.
- Background Atmosphere: Warm linen cream (#FAF8F5) with very subtle, slow-moving ambient blurred color orbs (sage green & warm peach/pastel blue at 15% opacity) floating in the background to make the app feel alive and breathing.
- Dark Mode: Deep velvety charcoal (#121514) with muted moss (#2A332E) and soft glowing starlight accents.
- Palette:
  * Primary Accent: Sage Green (#7C9A82)
  * Secondary Accent: Dusty Sky Blue (#8EA8C3)
  * Warm Accent: Soft Terracotta / Sand (#D9B89C)
  * Text: Soft Espresso Charcoal (#2C302E) and Muted Slate (#6E7571)
- Typography: Use "Plus Jakarta Sans" for clean UI + "Instrument Serif" or "Lora" (italic) for empathetic greetings, quotes, and affirmations to give it an editorial, high-end magazine feel.
- Micro-interactions: Smooth spring transitions, gentle scale-on-tap buttons, and subtle breathing pulse animations.

Layout & Navigation:
- Centered sleek mobile-first frame on desktop (max-w-md with soft device shadow and outer ambient backdrop), full-screen on mobile.
- Floating frosted-glass bottom navigation bar (5 minimalist Lucide icons with active pill indicator & soft labels):
  1. Home
  2. Journal
  3. Vent
  4. Steps
  5. Jar

Top Header (Home screen only):
- Minimalist MINDORA wordmark with a tiny glowing lotus/spark icon.
- Right side: Subtle SOS icon button (opens a calm Crisis Support modal with Talian HEAL 15555 & Befrienders KL 03-7627 2929) + Settings icon (Dark/Light toggle, Guest Mode badge, mock PIN lock).

Screens & Features:

1. Onboarding (First Visit):
- Full-screen dreamy ambient gradient background with floating MINDORA emblem.
- Editorial headline: "A quiet place for your mind."
- SIGN UP & LOG IN functions

2. Home (Utama):
- Soft italic serif greeting: "Good afternoon, [Name]" + gentle subtext ("Take a slow breath. How are you arriving today?").
- Hero Card: Glassmorphic Mood Check-in with 5 beautifully designed custom mood pills/icons (Calm, Okay, Tired, Anxious, Heavy) that glow softly with their own pastel aura when tapped.
- Smart Gentle Suggestion Card: Slides up smoothly after picking a mood:
  * Anxious/Heavy → "Want to put it down?" → Button to Vent Space
  * Tired → "Low battery today? Let's keep it tiny." → Button to Micro Steps
  * Calm/Okay → "Save a piece of this feeling." → Button to Journal / Jar

3. Journal (Log):
- Timeline of daily entries styled like crisp editorial postcards with color-coded pastel mood dots and soft shadows.
- Floating "+" glass button → opens a sleek bottom sheet drawer to add mood, write a note, or toggle a mock animated voice-note recorder.
- Persist entries in localStorage.

4. Vent Space (Ruang Luah):
- Ultra-serene distraction-free canvas with soft vignette.
- Prompt in italic serif: "What's weighing on your mind?"
- Borderless transparent textarea that floats on the canvas.
- Pill button: "Let It Go".
- On click: Smoothly animate the text dissolving, blurring, and floating upward like fading mist/particles (never saved to storage), then reveal a calming affirmation: "Released. You don't have to carry it all." + gentle "Return Home" button.

5. Micro Steps (Tugasan Mikro):
- Sleek segmented pill selector at the top: Low / Medium / High energy.
- Show max 3 generous, tactile cards with tiny achievable tasks (e.g., Low: "Drink a glass of water", "Open a window for 2 minutes", "Drop your shoulders and exhale").
- Checking a task triggers a soft sage-green ripple glow, smooth strikethrough, and a gentle serif toast: "Even one small step counts today." No harsh streaks.

6. Gratitude Jar (Kotak Syukur):
- Visual centerpiece: An artistic, glowing translucent glass jar illustration (SVG/CSS) filled with softly twinkling pastel star/paper orbs floating gently inside.
- Two elegant pill buttons:
  * "Add Moment" → bottom sheet modal to save a happy note.
  * "Open One" → shakes the jar gently and pops open a floating cream postcard showing a random saved memory.
- Pre-populate with 3 warm sample memories so the jar glows immediately.

Technical Stack:
- React, Tailwind CSS, Lucide Icons, Framer Motion (for buttery-smooth page transitions, bottom sheets, ambient background orbs, and the Vent Space dissolve animation).
- All state saved in localStorage (except Vent Space, which is strictly ephemeral).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mindora-feelings-and-hope.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/344362e4-936e-4fb6-9c39-6223f92e12b1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
