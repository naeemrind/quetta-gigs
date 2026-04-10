import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Search } from "lucide-react";
import { CATEGORIES } from "@shared/constants";

interface JobPostingInputProps {
  onFocus?: () => void;
  isAuthenticated?: boolean;
  onPostClick?: (text: string) => void;
}

const JOB_PLACEHOLDERS = [
  "Need a plumber? Type here...",
  "Looking for electrical work? Type here...",
  "Need painting done? Type here...",
  "Want AC repair? Type here...",
  "Need carpentry work? Type here...",
  "Looking for cleaning services? Type here...",
  "Need tutoring? Type here...",
  "Describe your job here...",
];

export default function JobPostingInput({ onFocus, isAuthenticated, onPostClick }: JobPostingInputProps) {
  const [jobText, setJobText] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [detectedCategory, setDetectedCategory] = useState<string | null>(null);

  // Cycle through placeholders
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % JOB_PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Detect category from user input
  useEffect(() => {
    if (!jobText.trim()) {
      setDetectedCategory(null);
      return;
    }

    const lowerText = jobText.toLowerCase();
    const detected = CATEGORIES.find((cat) =>
      lowerText.includes(cat.label.toLowerCase())
    );
    setDetectedCategory(detected?.value || null);
  }, [jobText]);

  const handleSubmit = () => {
    if (jobText.trim() && onPostClick) {
      onPostClick(jobText);
    }
  };

  return (
    <Card className="p-4 bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="space-y-3">
        {/* Main Input */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Zap className="text-primary" size={20} />
          </div>
          <Input
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            onFocus={onFocus}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={JOB_PLACEHOLDERS[placeholderIndex]}
            className="flex-1 bg-muted border-0 rounded-full text-base placeholder:text-muted-foreground/60"
          />
        </div>

        {/* Detected Category Badge & Submit */}
        {jobText.trim() && (
          <div className="flex items-center justify-between pl-13">
            <div className="flex items-center gap-2">
              {detectedCategory && (
                <div className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                  <Search size={14} />
                  {CATEGORIES.find((c) => c.value === detectedCategory)?.label}
                </div>
              )}
            </div>
            <Button
              onClick={handleSubmit}
              size="sm"
              className="rounded-full"
            >
              Post Job
            </Button>
          </div>
        )}

        {/* Quick Suggestions */}
        {!jobText.trim() && (
          <div className="flex flex-wrap gap-2 pl-13">
            {CATEGORIES.slice(0, 4).map((cat) => (
              <button
                key={cat.value}
                onClick={() => setJobText(`I need ${cat.label.toLowerCase()}... `)}
                className="text-xs px-3 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
