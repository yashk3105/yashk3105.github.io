"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePref } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const options: Array<{ id: ThemePref; label: string; Icon: typeof Sun }> = [
  { id: "light", label: "Light theme", Icon: Sun },
  { id: "system", label: "System theme", Icon: Monitor },
  { id: "dark", label: "Dark theme", Icon: Moon },
];

export function ThemeSwitcher({ className }: { className?: string }) {
  const { pref, setTheme } = useTheme();
  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5", className)}
    >
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={pref === id}
          aria-label={label}
          title={label}
          onClick={() => setTheme(id)}
          className={cn(
            "grid h-7 w-7 place-items-center rounded-full text-subtle transition-colors hover:text-fg",
            pref === id && "bg-surface-2 text-fg shadow-sm",
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </button>
      ))}
    </div>
  );
}
