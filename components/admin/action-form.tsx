"use client";

import { useActionState, type ReactNode } from "react";
import type { State } from "@/app/admin/actions";

/** Form dashboard yang menampilkan hasil server action dan mengunci tombol selama proses. */
export function ActionForm({
  action,
  children,
  className,
}: {
  action: (state: State, data: FormData) => Promise<State>;
  children: ReactNode;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className={className}>
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {state.error && <p role="alert" className="w-full text-sm text-red-600">{state.error}</p>}
      {state.ok && <p role="status" className="w-full text-sm text-green-700">{state.ok}</p>}
    </form>
  );
}
