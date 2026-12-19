import { createFileRoute } from "@tanstack/react-router";
import { SpeakingList } from "@/components/speaking/speaking-list";
import { pageSeo } from "@/lib/seo";

export const Route = createFileRoute("/speaking")({
  head: () =>
    pageSeo({
      title: "Speaking — Emmanuel Isenah",
      description: "Talks and public speaking by Emmanuel Isenah.",
      url: "/speaking",
    }),
  component: SpeakingList,
});
