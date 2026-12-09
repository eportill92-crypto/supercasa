"use client";

import { useTransition } from "react";
import { addMissingIngredientsToShoppingList } from "@/lib/actions/recipes";

export default function AddMissingButton({ recipeId, count }: { recipeId: string; count: number }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => addMissingIngredientsToShoppingList(recipeId))}
      className="btn-primary w-full"
    >
      {isPending ? "Agregando..." : `🛒 Agregar ${count} faltante${count === 1 ? "" : "s"} a la lista`}
    </button>
  );
}
