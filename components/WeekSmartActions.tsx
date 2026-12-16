"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { suggestWeek, repeatLastWeek } from "@/lib/actions/meal-plan";

export default function WeekSmartActions({ weekStartIso }: { weekStartIso: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function onSuggest() {
    startTransition(async () => {
      await suggestWeek(weekStartIso);
      router.refresh();
    });
  }

  function onRepeat() {
    startTransition(async () => {
      await repeatLastWeek(weekStartIso);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={isPending} onClick={onSuggest} className="btn-secondary disabled:opacity-50">
        ✨ Sugerir semana
      </button>
      <button type="button" disabled={isPending} onClick={onRepeat} className="btn-secondary disabled:opacity-50">
        🔁 Repetir la pasada
      </button>
    </div>
  );
}
