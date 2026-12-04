import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Palette, Sun, Moon } from "lucide-react";

type ColorPalette = "navy-gold" | "charcoal-copper";

const PALETTE_STORAGE_KEY = "propel_color_palette";

export function ThemePreviewSwitcher() {
  const { resolvedTheme, setTheme } = useTheme();
  const [palette, setPalette] = useState<ColorPalette>(() => {
    try {
      const saved = localStorage.getItem(PALETTE_STORAGE_KEY);
      return saved === "charcoal-copper" ? "charcoal-copper" : "navy-gold";
    } catch {
      return "navy-gold";
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (palette === "charcoal-copper") {
      root.setAttribute("data-palette", "charcoal-copper");
    } else {
      root.removeAttribute("data-palette");
    }
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch {
      // ignore
    }
  }, [palette]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full border border-border bg-card/95 backdrop-blur-md px-2.5 py-1.5 shadow-lg text-xs">
      <Palette className="h-3.5 w-3.5 text-primary ml-1" />
      <button
        type="button"
        onClick={() => setPalette("navy-gold")}
        className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
          palette === "navy-gold"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Navy & Gold
      </button>
      <button
        type="button"
        onClick={() => setPalette("charcoal-copper")}
        className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
          palette === "charcoal-copper"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Charcoal & Copper
      </button>
      <span className="h-4 w-px bg-border mx-0.5" />
      <button
        type="button"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        title={resolvedTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {resolvedTheme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
