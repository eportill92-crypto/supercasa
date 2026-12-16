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
        <h1 className="font-logo text-3xl font-bold">Hola{firstName ? `, ${firstName}` : ""}</h1>
        <p className="mt-1 text-sm text-ink-soft">¿Qué {isShared ? "quieren" : "quieres"} hacer hoy?</p>
        {isShared && household && (
          <Link
            href="/familia"
            className="mt-3 flex w-fit items-center gap-1.5 rounded-full bg-brand-light px-3 py-1.5 text-xs font-bold text-brand-text"
          >
            <Icon name="users" className="h-3.5 w-3.5" />
            {household.members.length} integrantes
          </Link>
        )}
      </div>

      <Link
        href="/buscar"
        className="flex items-center gap-2 rounded-2xl border border-black/5 bg-white px-4 py-3 text-sm text-ink-soft shadow-sm"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        Busca productos, recetas, personas…
      </Link>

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
        <HomeHeroCard
          href="/lista-compra"
          background="#2a1422"
          icon={<Icon name="cart" className="h-5 w-5" />}
          pill={shoppingList.length > 0 ? `${shoppingList.length} en tu lista` : undefined}
          title={isShared ? "Pedir nuestro súper" : "Pedir el súper"}
          copy={`Arma ${isShared ? "el pedido de la casa" : "tu pedido"} con tu lista, tu semana planeada y tu último pedido.`}
        />

        <HomeHeroCard
          href="/menu-semanal"
          background="#8a4fe8"
          icon={<Icon name="calendar" className="h-5 w-5" />}
          pill={`${daysPlanned} de 7 días listos`}
          title={isShared ? "Planear la semana" : "Planear tu semana"}
          copy="Desayuno, comida, cena y snacks: generamos la lista de compra sola."
        />

        <HomeHeroCard
          href="/recetas"
          background="#5b2366"
          icon={<Icon name="book" className="h-5 w-5" />}
          title="Recetario"
          copy="Tus recetas de siempre, o súbelas por foto, PDF o link y las leemos por ti."
        />
      </div>

      <RecurrenceReminders rows={recurrenceReminders} viewListHref="/lista-compra" />
    </div>
  );
}

// Tarjeta grande de Inicio (Pedir el súper / Planear la semana / Recetario): ícono en círculo,
// pill de estado arriba a la derecha y un destello decorativo en la esquina, como en las
// pantallas de referencia del PDF de rediseño.
function HomeHeroCard({
  href,
  background,
  icon,
  pill,
  title,
  copy,
}: {
  href: string;
  background: string;
  icon: React.ReactNode;
  pill?: string;
  title: string;
  copy: string;
}) {
  return (
    <Link
      href={href}
      className="relative flex flex-col overflow-hidden rounded-3xl p-6 text-white shadow-lg transition hover:-translate-y-0.5"
      style={{ background }}
    >
      <svg
        width="96"
        height="96"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="pointer-events-none absolute -bottom-3 -right-3 text-white/10"
      >
        <path d="M12 0c.6 4.6 2 7.4 5 9-3 1.6-4.4 4.4-5 9-.6-4.6-2-7.4-5-9 3-1.6 4.4-4.4 5-9Z" />
      </svg>
      <div className="relative flex items-center justify-between">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15">{icon}</span>
        {pill && <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{pill}</span>}
      </div>
      <div className="relative mt-4 font-logo text-2xl font-bold leading-tight">{title}</div>
      <p className="relative mt-1 flex-1 text-sm opacity-90">{copy}</p>
      <div className="relative mt-4 flex items-center gap-1.5 text-sm font-bold">
        Empezar <span aria-hidden>→</span>
      </div>
    </Link>
  );
}
