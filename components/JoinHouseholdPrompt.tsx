"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { joinHousehold } from "@/lib/actions/household";

type State = { error: string } | { success: true } | null;

export default function JoinHouseholdPrompt({ initialCode }: { initialCode: string }) {
  const router = useRouter();
  const [state, formAction, joining] = useActionState<State, FormData>(async (_prev, fd) => {
    const result = await joinHousehold(fd);
    if (result && "success" in result) router.push("/ajustes");
    return result ?? null;
  }, null);

  return (
    <form action={formAction} className="card flex flex-col gap-3">
      <label className="text-xs font-bold text-ink-soft">Código de invitación</label>
      <input name="inviteCode" defaultValue={initialCode} required className="input" />
      <button type="submit" disabled={joining} className="btn-primary">
        {joining ? "Uniendo..." : "Unirme"}
      </button>
      {state && "error" in state && <p className="text-sm font-semibold text-berry-text">{state.error}</p>}
    </form>
  );
}
