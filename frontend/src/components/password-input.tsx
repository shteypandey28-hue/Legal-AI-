"use client";
import { useState, type ComponentProps } from "react";
import { LockKeyhole, Eye, EyeOff } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
export function PasswordInput({ className, ...props }: ComponentProps<typeof Input>) {
  const [visible, show] = useState(false);
  const action = visible ? "Hide password" : "Show password";
  return (
    <div className="relative">
      <LockKeyhole
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn("h-11 bg-card pr-11 pl-10", className)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
        aria-label={action}
        title={action}
        onClick={() => show(!visible)}
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
