"use client";

import { useTransition } from "react";
import { mergeDuplicateShoppingItems } from "@/lib/actions/shopping-list";

export default function MergeDuplicateButton({ productId }: { productId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => mergeDuplicateShoppingItems(productId))}
      className="shrink-0 text-xs font-bold text-brand-text underline disabled:opacity-50"
    >
      {isPending ? "Combinando..." : "Combinar en una"}
    </button>
  );
}
