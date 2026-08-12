// glide-ui: 4
//
// Toast — imperative toast notifications (sonner-backed). Mount <Toaster /> once at app root; emit from anywhere via toast(...).
// exports: Toaster (component), toast (function with .success/.error/.warning/.info/.promise/.message)
// Toaster props: position? (default "bottom-center"), visibleToasts? (default 3), ToasterProps from sonner
// toast("Saved")   toast.success("Done")   toast.error("Failed")   toast.promise(p, { loading, success, error })

import React, { useEffect, useState } from "react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
import { cn } from "@glide/cn";

export { toast };

/**
 * Toast notification host. Mount once at the root of your app. Toasts are
 * emitted imperatively from anywhere via `toast(...)` / `toast.success(...)` /
 * `toast.error(...)` / etc. Theme auto-syncs with the `.dark` class on
 * `<html>`.
 */
export function Toaster({ className, ...props }: ToasterProps) {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
      ? "dark"
      : "light",
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setTheme(
        document.documentElement.classList.contains("dark") ? "dark" : "light",
      );
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <Sonner
      data-slot="toaster"
      theme={theme}
      position="bottom-center"
      visibleToasts={3}
      className={cn("toaster group", className)}
      style={
        {
          // Sonner styles toasts via CSS custom properties — overriding
          // them here is the documented way to re-theme. Default/variant
          // bg + text are inverted so toasts stand out on any surface.
          "--normal-bg": "var(--color-primary)",
          "--normal-text": "var(--color-background)",
          "--normal-border": "transparent",
          "--success-bg": "var(--color-success)",
          "--success-text": "var(--color-background)",
          "--success-border": "transparent",
          "--error-bg": "var(--color-error)",
          "--error-text": "var(--color-background)",
          "--error-border": "transparent",
          "--warning-bg": "var(--color-warning)",
          "--warning-text": "var(--color-background)",
          "--warning-border": "transparent",
          "--info-bg": "var(--color-info)",
          "--info-text": "var(--color-background)",
          "--info-border": "transparent",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          description: "group-[.toast]:text-background/70",
          actionButton:
            "group-[.toast]:bg-background group-[.toast]:text-primary",
          cancelButton:
            "group-[.toast]:bg-background/20 group-[.toast]:text-background",
        },
      }}
      {...props}
    />
  );
}
Toaster.displayName = "Toaster";
