export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { computeShoppingList } from "@/lib/actions/shopping-list";
import { hasLacomerCredentials, getDefaultAddress } from "@/lib/actions/settings";
import { getWeekMealPlan } from "@/lib/actions/meal-plan";
import { getRecurrenceReminders } from "@/lib/actions/recurrence";
import { getHousehold } from "@/lib/actions/household";
import { getMonday, MEAL_TYPES, today } from "@/lib/date-utils";
import { isOnboardingComplete } from "@/lib/actions/onboarding";
import RecurrenceReminders from "@/components/RecurrenceReminders";
import LandingPage from "@/components/LandingPage";
import Icon from "@/components/Icon";

export default async function Home() {
  const session = await auth();
  if (!session?.user) {
    return <LandingPage />;
  }

  // Cuentas nuevas (onboardingCompletedAt null) pasan primero por /bienvenida — las que ya
  // existían quedaron marcadas como "ya hecho" en la migración, así que esto nunca les
  // aparece de sorpresa a usuarios establecidos.
  if (!(await isOnboardingComplete())) {
    redirect("/bienvenida");
  }

  const monday = getMonday(new Date());
  const [shoppingList, { configured }, address, weekEntries, recurrenceReminders, household] = await Promise.all([
    computeShoppingList(),
    hasLacomerCredentials(),
    getDefaultAddress(),
    getWeekMealPlan(monday),
    getRecurrenceReminders(),
    getHousehold(),
  ]);

  const readyToAutomate = configured && !!address;
  const daysPlanned = new Set(weekEntries.map((e) => new Date(e.date).toDateString())).size;
  const firstName = session?.user?.name?.split(" ")[0];

  // La comida de hoy a mostrar: la primera sin preparar en orden desayuno→snack, o si
  // todas ya se prepararon, la primera (para que la tarjeta no desaparezca al terminar el día).
  const todayTime = today().getTime();
  const todayMeals = weekEntries
    .filter((e) => new Date(e.date).getTime() === todayTime)
    .sort((a, b) => MEAL_TYPES.indexOf(a.mealType as (typeof MEAL_TYPES)[number]) - MEAL_TYPES.indexOf(b.mealType as (typeof MEAL_TYPES)[number]));
  const todayMeal = todayMeals.find((e) => !e.prepared) ?? todayMeals[0] ?? null;
  const MEAL_LABEL: Record<string, string> = { desayuno: "Desayuno", comida: "Comida", cena: "Cena", snack: "Snack" };

  const isShared = !!household && household.members.length > 1;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-logo text-3xl font-bold">Hola{firstName ? `, ${firstName}` : ""}</h1>
          {isShared && household && (
            <Link
              href="/familia"
              className="flex items-center gap-1.5 rounded-full bg-ink/5 px-3 py-1 text-xs font-bold text-ink-soft"
            >
              <Icon name="users" className="h-3.5 w-3.5" />
              {household.name} · {household.members.length} integrantes
            </Link>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          {new Date().toLocaleDateString("es-MX", { dateStyle: "long" })} · ¿Qué quieres hacer hoy?
        </p>
      </div>

      {!readyToAutomate && (
        <div className="flex flex-col items-start gap-3 rounded-3xl bg-mint-light p-5 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-mint-dark">
            <Icon name="pin" className="h-4 w-4" />
          </span>
            Para pedir automáticamente en La Comer necesitas guardar
            {!configured && " tus credenciales"}
            {!configured && !address && " y"}
            {!address && " tu dirección de entrega"}.
          </span>
          <Link
            href={!configured ? "/mis-supers" : "/direccion-y-pago"}
            className="shrink-0 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white"
          >
            Ir a {!configured ? "Mis súpers" : "Dirección y pago"}
          </Link>
        </div>
      )}

      {todayMeal && (
        <Link
          href="/menu-semanal"
          className="flex items-center justify-between rounded-3xl border border-black/5 bg-white p-5 shadow-sm transition hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-light text-mint-dark">
              <Icon name="book" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                Hoy de {MEAL_LABEL[todayMeal.mealType] ?? todayMeal.mealType}
              </p>
              <p className="font-logo text-lg font-bold">{todayMeal.recipe.name}</p>
            </div>
          </div>
          <span className="shrink-0 text-sm font-bold text-ink-soft">Ver día →</span>
        </Link>
      )}

      {/* Las 3 opciones principales de inicio: pedir el súper, planear la semana y el
          recetario — sin despensa/inventario (difícil de mantener al día, se quitó). */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/lista-compra"
          className="flex flex-col rounded-3xl p-6 text-white shadow-lg transition hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg,#2a1422 0%,#2a1422 100%)" }}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Icon name="cart" className="h-5 w-5" />
            </span>
            {shoppingList.length > 0 && (
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                {shoppingList.length} en tu lista
              </span>
            )}
          </div>
          <div className="mt-3 font-logo text-xl font-bold">{isShared ? "Pedir nuestro súper" : "Pedir el súper"}</div>
          <p className="mt-1 flex-1 text-sm opacity-90">
            Arma {isShared ? "el pedido de la casa" : "tu pedido"} con tu lista, tu semana planeada y tu último pedido.
          </p>
          <div className="mt-4 flex items-center gap-1.5 text-sm font-bold">
            Empezar <span aria-hidden>→</span>
          </div>
        </Link>

        <Link
          href="/menu-semanal"
          className="flex flex-col rounded-3xl p-6 text-white shadow-lg transition hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg,#8a4fe8 0%,#8a4fe8 100%)" }}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Icon name="calendar" className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              {daysPlanned} de 7 días listos
            </span>
          </div>
          <div className="mt-3 font-logo text-xl font-bold">{isShared ? "Planear la semana" : "Planear tu semana"}</div>
          <p className="mt-1 flex-1 text-sm opacity-90">
            Desayuno, comida, cena y snacks: generamos la lista de compra sola.
          </p>
          <div className="mt-4 flex items-center gap-1.5 text-sm font-bold">
            Empezar <span aria-hidden>→</span>
          </div>
        </Link>

        <Link
          href="/recetas"
          className="flex flex-col rounded-3xl p-6 text-white shadow-lg transition hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg,#5b2366 0%,#5b2366 100%)" }}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Icon name="book" className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 font-logo text-xl font-bold">Recetario</div>
          <p className="mt-1 flex-1 text-sm opacity-90">
            Tus recetas de siempre, o súbelas por foto, PDF o link y las leemos por ti.
          </p>
          <div className="mt-4 flex items-center gap-1.5 text-sm font-bold">
            Empezar <span aria-hidden>→</span>
          </div>
        </Link>
      </div>

      <RecurrenceReminders rows={recurrenceReminders} viewListHref="/lista-compra" />
    </div>
  );
}
