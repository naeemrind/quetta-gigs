import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <button
      onClick={toggleTheme}
      className="group relative inline-flex items-center justify-center p-2 rounded-lg transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800"
      aria-label="Toggle theme"
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {/* Background glow effect */}
      <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-yellow-200 to-orange-200 dark:from-blue-900 dark:to-purple-900 blur-md -z-10" />

      {/* Icon container with smooth transition */}
      <div className="relative w-6 h-6 flex items-center justify-center">
        {theme === "light" ? (
          <Sun
            size={20}
            className="text-yellow-500 transition-all duration-300 rotate-0 scale-100"
            strokeWidth={2.5}
          />
        ) : (
          <Moon
            size={20}
            className="text-blue-400 transition-all duration-300 rotate-0 scale-100"
            strokeWidth={2.5}
          />
        )}
      </div>

      {/* Tooltip */}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-1 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
        {theme === "light" ? "Dark Mode" : "Light Mode"}
      </div>
    </button>
  );
}
