"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setMyPrivacy } from "@/lib/actions/follows";

export default function PrivacyToggle({ initialIsPrivate }: { initialIsPrivate: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function onChange(checked: boolean) {
    startTransition(async () => {
      const fd = new FormData();
      if (checked) fd.set("isPrivate", "on");
      await setMyPrivacy(fd);
      router.refresh();
    });
  }

  return (
    <label className="flex items-start gap-3 rounded-2xl bg-black/[0.03] px-4 py-3 text-sm">
      <input
        type="checkbox"
        defaultChecked={initialIsPrivate}
        disabled={isPending}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-brand"
      />
      <span>
        <span className="block font-bold text-ink">Cuenta privada</span>
        <span className="block text-xs text-ink-soft">
          Solo quien sigues y aprobaste puede ver tu bio y tus Tastelists. Pública: cualquiera puede verlas.
        </span>
      </span>
    </label>
  );
}
