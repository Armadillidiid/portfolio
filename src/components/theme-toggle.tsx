import { Moon, Sun } from "lucide-react";
import { useThemeMode } from "@/components/theme-provider";

type ThemeToggleProps = {
  showLabel?: boolean;
};

export function ThemeToggle({ showLabel = false }: ThemeToggleProps) {
  const { mode, toggle } = useThemeMode();
  const isDark = mode === "dark";

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        className="flex w-full items-center justify-between text-sm uppercase tracking-widest text-muted-foreground hover:text-secondary transition-colors"
      >
        <span>Theme</span>
        <span className="flex items-center gap-2 text-secondary">
          {isDark ? "Dark" : "Light"}
          {isDark ? (
            <Moon aria-hidden="true" className="size-4" />
          ) : (
            <Sun aria-hidden="true" className="size-4" />
          )}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="text-muted-foreground hover:text-primary transition-colors active:scale-95"
    >
      {isDark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
    </button>
  );
}
