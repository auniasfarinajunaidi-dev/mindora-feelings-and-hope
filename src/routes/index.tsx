import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MINDORA — A quiet place for your mind" },
      {
        name: "description",
        content: "MINDORA is a calm phone app for mood check-ins, journaling, letting go and small daily steps.",
      },
      { property: "og:title", content: "MINDORA — A quiet place for your mind" },
      {
        property: "og:description",
        content: "A calm phone app for mood check-ins, journaling, letting go and small daily steps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-muted-foreground text-xs font-semibold tracking-[0.3em]">MINDORA</p>
        <h1 className="text-foreground mt-4 text-3xl font-semibold">A quiet place for your mind.</h1>
        <p className="text-muted-foreground mt-3 text-sm">
          MINDORA lives on your phone. If you just confirmed your email, go back to the app and log in.
        </p>
      </div>
    </main>
  );
}
