import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const REVEAL_SECONDS = 10;

export function maskApiKey(value: string) {
  return value.length <= 12 ? "••••••••••••" : `${value.slice(0, 8)}••••••••••••${value.slice(-4)}`;
}

export function TimedApiKey({
  value,
  textClassName,
  buttonClassName,
  displayId,
}: {
  value: string;
  textClassName?: string;
  buttonClassName?: string;
  displayId?: string;
}) {
  const { t, i18n } = useTranslation();
  const [reveal, setReveal] = useState<{ expiresAt: number; value: string } | null>(null);
  const [remaining, setRemaining] = useState(0);
  const revealed = reveal?.value === value && remaining > 0;

  useEffect(() => {
    if (!reveal || reveal.value !== value) return;
    const { expiresAt } = reveal;
    let timer: number | undefined;
    function update() {
      window.clearTimeout(timer);
      const left = expiresAt - performance.now();
      if (left <= 0) {
        setReveal(null);
        setRemaining(0);
        return;
      }
      setRemaining(Math.ceil(left / 1000));
      timer = window.setTimeout(update, left % 1000 || 1000);
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [reveal, value]);

  function toggle() {
    if (revealed) {
      setReveal(null);
      setRemaining(0);
      return;
    }
    setRemaining(REVEAL_SECONDS);
    setReveal({ expiresAt: performance.now() + REVEAL_SECONDS * 1000, value });
  }

  return (
    <>
      <span
        className={cn("min-w-0 flex-1", revealed ? "break-all" : "truncate", textClassName)}
        data-ocid={displayId}
      >
        {revealed ? value : maskApiKey(value)}
      </span>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={toggle}
          aria-label={revealed ? t("api_keys.hide_key") : t("api_keys.reveal_key")}
          aria-pressed={revealed}
          data-ocid="api_keys.reveal.toggle"
          className={cn(
            "flex min-h-8 min-w-8 items-center justify-center rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            buttonClassName,
          )}
        >
          {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
        {revealed && (
          <span role="timer" aria-live="off" className="rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-primary">
            {new Intl.NumberFormat(i18n.language, { style: "unit", unit: "second", unitDisplay: "narrow" }).format(remaining)}
          </span>
        )}
      </div>
    </>
  );
}
