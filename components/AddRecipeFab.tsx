"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import AddRecipeForm from "./AddRecipeForm";

type RecipeCategoryOption = { id: string; name: string; emoji: string };

// Botón flotante "+" que reemplaza la sección fija de "Agregar receta" al fondo de la
// página: abre el mismo formulario en un pop-up, sin tener que hacer scroll hasta abajo.
// (Sin estado "mounted": `open` solo se vuelve true por un clic del usuario, que no puede
// pasar durante SSR/hidratación, así que para cuando createPortal corre ya es 100% cliente.)
export default function AddRecipeFab({
  categories,
  variant = "fab",
}: {
  categories: RecipeCategoryOption[];
  variant?: "fab" | "button";
}) {
  const [open, setOpen] = useState(false);

  const modal = open && (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/45" onClick={() => setOpen(false)} />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-ink">Agregar receta</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-black/5"
          >
            ✕
          </button>
        </div>
        <AddRecipeForm categories={categories} />
      </div>
    </div>
  );

  return (
    <>
      {variant === "button" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-primary shrink-0"
        >
          📷 Subir receta
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Agregar receta"
          className="fixed right-6 bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-dark"
        >
          +
        </button>
      )}
      {modal && createPortal(modal, document.body)}
    </>
  );
}
