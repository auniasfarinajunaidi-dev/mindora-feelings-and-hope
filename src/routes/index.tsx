import { createFileRoute } from "@tanstack/react-router";

import homeShot from "@/assets/mindora-home.jpg.asset.json";
import jarShot from "@/assets/mindora-jar.jpg.asset.json";
import journalShot from "@/assets/mindora-journal.jpg.asset.json";
import shareImage from "@/assets/mindora-share.jpg.asset.json";
import stepsShot from "@/assets/mindora-steps.jpg.asset.json";

const SITE = "https://mindora-feelings-and-hope.lovable.app";
const TITLE = "MINDORA — A quiet place for your mind";
const DESCRIPTION =
  "See MINDORA, a calm phone app for mood check-ins, journaling, letting go and small daily steps.";
const SHARE_IMAGE = `${SITE}${shareImage.url}`;

const SCREENS = [
  {
    src: homeShot.url,
    alt: "MINDORA Home screen with a mood check-in and a gentle suggestion",
    title: "Check in",
    text: "Pick how you are arriving today and get one gentle suggestion.",
  },
  {
    src: journalShot.url,
    alt: "MINDORA Journal screen with a timeline of daily entries",
    title: "Journal",
    text: "Keep short daily notes, each marked with its mood.",
  },
  {
    src: stepsShot.url,
    alt: "MINDORA Steps screen with three small tasks for low energy",
    title: "Small steps",
    text: "Three tiny tasks matched to the energy you have.",
  },
  {
    src: jarShot.url,
    alt: "MINDORA Jar screen with a glowing jar of saved good moments",
    title: "Gratitude jar",
    text: "Save good moments and open one when you need it.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SHARE_IMAGE },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="bg-background min-h-screen overflow-hidden">
      <section className="relative isolate mx-auto max-w-5xl px-6 pt-20 pb-12 text-center sm:pt-28">
        <div
          aria-hidden
          className="bg-primary/20 absolute top-0 left-1/2 -z-10 size-[28rem] -translate-x-1/2 rounded-full blur-3xl"
        />
        <p className="text-muted-foreground text-xs font-semibold tracking-[0.3em]">MINDORA</p>
        <h1 className="text-foreground mt-5 font-serif text-5xl leading-tight italic sm:text-7xl">
          A quiet place for your mind.
        </h1>
        <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-base sm:text-lg">
          A calm phone app for mood check-ins, journaling, letting go and small daily steps.
        </p>
        <p className="border-border bg-card text-foreground mt-8 inline-block rounded-full border px-5 py-2.5 text-sm font-medium">
          Made for iPhone and Android
        </p>
      </section>

      <section aria-label="Screens from the app" className="mx-auto max-w-6xl px-6 pb-16">
        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
          {SCREENS.map((screen, i) => (
            <li key={screen.title} className="text-center">
              <img
                src={screen.src}
                alt={screen.alt}
                width={645}
                height={1398}
                {...(i < 2 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
                className="border-border h-auto w-full rounded-[1.75rem] border shadow-[0_8px_30px_rgb(0,0,0,0.08)]"
              />
              <h2 className="text-foreground mt-5 text-base font-semibold">{screen.title}</h2>
              <p className="text-muted-foreground mt-1 text-sm">{screen.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="text-muted-foreground mx-auto max-w-xl px-6 pb-16 text-center text-sm">
        MINDORA lives on your phone. If you just confirmed your email, go back to the app and log
        in.
      </footer>
    </main>
  );
}
