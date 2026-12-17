"use client";

import { useMemo, useState, useTransition } from "react";
import { saveLacomerCredentials } from "@/lib/actions/settings";
import { saveHouseholdSize, completeOnboarding } from "@/lib/actions/onboarding";
import { addManualShoppingItem } from "@/lib/actions/shopping-list";
import { BASICS_HOGAR } from "@/lib/basics-hogar-seed";
import { ChispaLogo } from "./ChispaLogo";
import UsernameForm from "./UsernameForm";

type StoreOption = { id: string; slug: string; name: string; colorHex: string; automated: boolean };
type CategoryOption = { id: string; name: string };

type Step = "bienvenida" | "usuario" | "cuantos" | "elegir" | "varios-info" | "credenciales" | "personas" | "arranque" | "cierre";

function baseOrder(multi: boolean): Step[] {
  return ["bienvenida", "usuario", "cuantos", "elegir", ...(multi ? (["varios-info"] as Step[]) : []), "credenciales", "personas", "arranque", "cierre"];
}

function nextStep(current: Step, multi: boolean): Step {
  const order = baseOrder(multi);
  const idx = order.indexOf(current);
  return order[Math.min(idx + 1, order.length - 1)];
}

function prevStep(current: Step, multi: boolean): Step {
  const order = baseOrder(multi);
  const idx = order.indexOf(current);
  return order[Math.max(idx - 1, 0)];
}

export default function OnboardingWizard({
  stores,
  categories,
  suggestedUsername,
}: {
  stores: StoreOption[];
  categories: CategoryOption[];
  suggestedUsername: string;
}) {
  const [step, setStep] = useState<Step>("bienvenida");
  const [multi, setMulti] = useState(false);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [householdSize, setHouseholdSize] = useState(4);
  const [addedBasics, setAddedBasics] = useState<Record<string, boolean>>({});
  const [isPending, startTransition] = useTransition();
  const [credsMessage, setCredsMessage] = useState<string | null>(null);

  const categoryIdByName = useMemo(() => new Map(categories.map((c) => [c.name, c.id])), [categories]);
  const order = useMemo(() => baseOrder(multi), [multi]);
  const stepIndex = order.indexOf(step);
  const lacomerSelected = selectedStores.some((id) => stores.find((s) => s.id === id)?.slug === "lacomer");

  function go(dir: 1 | -1) {
    setStep((s) => (dir === 1 ? nextStep(s, multi) : prevStep(s, multi)));
  }

  function toggleStore(id: string) {
    if (multi) {
      setSelectedStores((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    } else {
      setSelectedStores([id]);
    }
  }

  function finish() {
    startTransition(async () => {
      if (householdSize > 0) {
        const fd = new FormData();
        fd.set("householdSize", String(householdSize));
        await saveHouseholdSize(fd);
      }
      await completeOnboarding();
    });
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 py-10">
      {step !== "bienvenida" && (
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${(stepIndex / (order.length - 1)) * 100}%` }}
            />
          </div>
          <button type="button" onClick={finish} className="shrink-0 text-xs font-bold text-ink-soft">
            Saltar
          </button>
        </div>
      )}

      {step === "bienvenida" && (
        <div className="card flex flex-col gap-5">
          <ChispaLogo className="h-11 w-11 text-brand" />
          <div>
            <h1 className="font-logo text-2xl font-bold">¡Hola! Armemos tu casa en menos de un minuto.</h1>
            <p className="mt-1 text-sm text-ink-soft">Un par de preguntas rápidas y listo.</p>
          </div>
          <div className="flex flex-col gap-2.5">
            {[
              { n: 1, icon: "👥", title: "Tu casa", text: "¿Cuántos son y qué comen?" },
              { n: 2, icon: "🏬", title: "Tu súper", text: "Conecta La Comer para pedir solo." },
              { n: 3, icon: "📍", title: "Tu dirección", text: "A dónde llevamos el pedido." },
            ].map((item) => (
              <div key={item.n} className="flex items-center gap-3 rounded-2xl bg-black/[0.03] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
                  {item.icon}
                </span>
                <div>
                  <div className="text-sm font-bold">
                    {item.n}. {item.title}
                  </div>
                  <div className="text-xs text-ink-soft">{item.text}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => go(1)} className="btn-primary">
              → Empezar
            </button>
            <button type="button" onClick={finish} className="text-sm font-bold text-ink-soft underline">
              Lo hago después
            </button>
          </div>
        </div>
      )}

      {step === "usuario" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">Elige tu @usuario</h2>
          <p className="text-sm text-ink-soft">
            Así te encuentran tus amigos y familia. Es único — nadie más lo puede tener — y lo puedes cambiar cuando
            quieras desde tu perfil.
          </p>
          <UsernameForm initialUsername={suggestedUsername} onSaved={() => go(1)} />
          <button type="button" onClick={() => go(1)} className="self-start text-sm font-bold text-ink-soft underline">
            Elegirlo después
          </button>
        </div>
      )}

      {step === "cuantos" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">¿Normalmente compras todo en un súper, o repartido en varios?</h2>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMulti(false);
                go(1);
              }}
              className="btn-secondary"
            >
              Uno solo
            </button>
            <button
              type="button"
              onClick={() => {
                setMulti(true);
                go(1);
              }}
              className="btn-secondary"
            >
              Varios, según el producto
            </button>
          </div>
        </div>
      )}

      {step === "elegir" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">{multi ? "¿Cuáles súpers usas?" : "¿Cuál súper usas?"}</h2>
          <div className="flex flex-wrap gap-2">
            {stores.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleStore(s.id)}
                className={`rounded-full border-2 px-4 py-2 text-sm font-bold transition ${
                  selectedStores.includes(s.id) ? "border-transparent text-white" : "border-black/10 bg-white text-ink"
                }`}
                style={selectedStores.includes(s.id) ? { background: s.colorHex } : undefined}
              >
                {s.name}
              </button>
            ))}
          </div>
          <button type="button" disabled={selectedStores.length === 0} onClick={() => go(1)} className="btn-primary self-start disabled:opacity-40">
            Continuar
          </button>
        </div>
      )}

      {step === "varios-info" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">Perfecto</h2>
          <p className="text-sm text-ink-soft">
            Cuando pidas, te preguntamos en cuál de estos quieres cada cosa — y con el tiempo
            aprendemos solos dónde compras cada producto.
          </p>
          <button type="button" onClick={() => go(1)} className="btn-primary self-start">
            Continuar
          </button>
        </div>
      )}

      {step === "credenciales" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">¿Conectamos tu cuenta para pedir en automático?</h2>
          {lacomerSelected ? (
            <>
              <p className="text-sm text-ink-soft">Tu correo y contraseña de La Comer, cifrados.</p>
              <form
                action={(fd) =>
                  startTransition(async () => {
                    await saveLacomerCredentials(fd);
                    setCredsMessage("Guardado. ✅");
                  })
                }
                className="flex flex-col gap-2"
              >
                <input name="email" type="email" placeholder="Correo de La Comer" className="input" />
                <input name="password" type="password" placeholder="Contraseña" className="input" />
                <button type="submit" disabled={isPending} className="btn-primary self-start">
                  {isPending ? "Guardando..." : "Conectar ahora"}
                </button>
                {credsMessage && <p className="text-sm font-semibold text-mint-text">{credsMessage}</p>}
              </form>
            </>
          ) : (
            <p className="text-sm text-ink-soft">
              Por ahora solo La Comer se puede conectar para pedir en automático — el resto de
              tus súpers los vamos a poder automatizar más adelante.
            </p>
          )}
          <button type="button" onClick={() => go(1)} className="self-start text-sm font-bold text-ink-soft underline">
            Ahora no
          </button>
        </div>
      )}

      {step === "personas" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">¿Para cuántas personas compras normalmente?</h2>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setHouseholdSize((n) => Math.max(1, n - 1))}
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-black/10 text-lg font-bold"
            >
              −
            </button>
            <span className="text-3xl font-extrabold">{householdSize}</span>
            <button
              type="button"
              onClick={() => setHouseholdSize((n) => Math.min(8, n + 1))}
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-black/10 text-lg font-bold"
            >
              +
            </button>
          </div>
          <button type="button" onClick={() => go(1)} className="btn-primary self-start">
            Continuar
          </button>
        </div>
      )}

      {step === "arranque" && (
        <div className="card flex flex-col gap-4">
          <h2 className="font-logo text-xl font-bold">Vamos a armar tu primera lista</h2>
          <p className="text-sm text-ink-soft">Toca lo que uses tú — el resto lo ignoramos.</p>
          <div className="flex flex-col gap-4">
            {BASICS_HOGAR.map((group) => (
              <div key={group.section}>
                <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-ink-soft">
                  {group.emoji} {group.section}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((name) => {
                    const added = !!addedBasics[name];
                    return (
                      <button
                        key={name}
                        type="button"
                        disabled={added}
                        onClick={() =>
                          startTransition(async () => {
                            const fd = new FormData();
                            fd.set("name", name);
                            fd.set("quantity", "1");
                            fd.set("productCategoryId", categoryIdByName.get(group.category) ?? "");
                            await addManualShoppingItem(fd);
                            setAddedBasics((prev) => ({ ...prev, [name]: true }));
                          })
                        }
                        className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold transition ${
                          added ? "border-mint bg-mint-light text-mint-text" : "border-black/10 bg-white text-ink"
                        }`}
                      >
                        {added ? "✓ " : "+ "}
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => go(1)} className="btn-primary self-start">
            Continuar
          </button>
        </div>
      )}

      {step === "cierre" && (
        <div className="card flex flex-col items-center gap-4 py-10 text-center">
          <h2 className="font-logo text-2xl font-bold">¡Listo, tu casa ya está organizada!</h2>
          <p className="text-sm text-ink-soft">Ya puedes planear tu semana, pedir el súper y guardar tus recetas.</p>
          <button type="button" disabled={isPending} onClick={finish} className="btn-primary">
            {isPending ? "Un momento..." : "Ir a mi casa"}
          </button>
        </div>
      )}
    </div>
  );
}
