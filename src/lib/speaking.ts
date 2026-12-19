import { speaking } from "@velite";

export function getAllSpeaking() {
  return speaking
    .filter((entry) => !entry.draft)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
