import { Button } from "@/components/ui/button";
import { FaGithub } from "react-icons/fa";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "lucide-react";

const EXTENSIONS_URL = "https://github.com/docs-plus/docs.plus/tree/main/extensions#readme";

export function AppHeader() {
  const { setTheme, resolvedTheme, systemTheme } = useTheme();

  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next === systemTheme ? "system" : next);
  };

  return (
    <header className="flex justify-between items-start gap-4 mb-6">
      <div className="text-[15px]/6">
        <h1 className="flex items-center gap-2 font-semibold">
          <a href="../" className="flex items-center gap-2.5 hover:underline underline-offset-4">
            <img src="../docs-plus.svg" alt="docs.plus" width="16" height="22" />
            Extension Lab
          </a>
          <span aria-hidden className="font-normal text-muted-foreground">/</span>
          Collab demo
        </h1>
        <p className="mt-2 text-muted-foreground">Open this page in a second tab and type. Both tabs share one text.</p>
      </div>
      <nav className="flex gap-2" aria-label="App actions">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light theme"
              : "Switch to dark theme"
          }
        >
          {resolvedTheme === "dark" ? (
            <SunIcon size={20} aria-hidden />
          ) : (
            <MoonIcon size={20} aria-hidden />
          )}
        </Button>
        <a
          href={EXTENSIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the extensions on GitHub in a new tab"
        >
          <Button type="button" variant="outline" size="icon">
            <FaGithub size={20} aria-hidden />
          </Button>
        </a>
      </nav>
    </header>
  );
}

export default AppHeader;
