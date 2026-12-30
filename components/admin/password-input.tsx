"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { field } from "./ui";

export function PasswordInput() {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative mt-1.5">
      <input id="password" name="password" type={shown ? "text" : "password"} required autoComplete="current-password" autoCapitalize="none" spellCheck={false} className={`${field} pr-11!`} />
      <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Sembunyikan password" : "Lihat password"} aria-pressed={shown} className="absolute right-0 top-0 flex size-11 cursor-pointer items-center justify-center text-neutral-500">
        {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
