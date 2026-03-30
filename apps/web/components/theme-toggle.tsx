"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { SunIcon, MoonIcon, ComputerDesktopIcon } from "@heroicons/react/24/outline";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeChange = (newTheme: string) => {
    // Fallback for browsers that do not support View Transitions
    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }

    // Set a class on html so CSS knows the direction of the transition
    document.documentElement.classList.remove('transition-to-dark', 'transition-to-light');
    document.documentElement.classList.add(`transition-to-${newTheme}`);
    
    document.startViewTransition(() => {
      setTheme(newTheme);
    });
  };

  if (!mounted) {
    return <div className="w-8 h-8 opacity-0" />; // Placeholder
  }

  return (
    <div className="relative flex items-center bg-slate-100 dark:bg-[#151D2C] rounded-lg p-1 border border-slate-200 dark:border-[#1E2738] w-[74px]">
      {/* Sliding Background */}
      <div 
        className={`absolute top-1 bottom-1 w-8 bg-white dark:bg-[#2A3441] rounded-md shadow-sm transition-transform duration-300 ease-out ${
          theme === 'dark' ? 'translate-x-[32px]' : 'translate-x-0'
        }`}
      />

      <button
        onClick={() => handleThemeChange("light")}
        className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-300 ${theme === "light"
            ? "text-slate-900"
            : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        title="Light Mode"
      >
        <SunIcon className="w-4 h-4" />
      </button>

      <button
        onClick={() => handleThemeChange("dark")}
        className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-300 ${theme === "dark"
            ? "text-white"
            : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
          }`}
        title="Dark Mode"
      >
        <MoonIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
