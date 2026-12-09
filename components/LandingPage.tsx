import Link from "next/link";
import Image from "next/image";
import LeadForm from "./LeadForm";

const TOOLS = [
  {
    icon: "🛒",
    bg: "bg-brand",
    title: "Pedir el súper",
    text: "Arma tu pedido por categoría, con lo que ya sabes que compras seguido.",
  },
  {
    icon: "🗂️",
    bg: "bg-mint",
    title: "Mi lista",
    text: "Una sola lista para comida, limpieza, higiene y lo que se te ocurra.",
  },
  {
    icon: "📅",
    bg: "bg-[#6e1f45]",
    title: "Planear tu semana",
    text: "Desayuno, comida, cena y snacks — la lista de compra se arma sola.",
  },
  {
    icon: "📖",
    bg: "bg-[#b7d1ea]",
    iconDark: true,
    title: "Recetario",
    text: "Tus recetas de siempre, o súbelas por foto, PDF o link y las leemos por ti.",
  },
];

export default function LandingPage() {
  return (
    // El <main> global de la app limita el ancho a max-w-5xl (pensado para el dashboard) —
    // esto la saca de ese contenedor para usar el ancho real de la pantalla, con su propio
    // máximo más generoso para pantallas grandes. El -mt-6 cancela el py-6 que <main> le pone
    // arriba (si no, queda una franja crema entre el header y el hero).
    <div className="relative left-1/2 right-1/2 -mx-[50vw] -mt-6 w-screen">
      {/* Hero — estilo del mockup de página web (dic. 2026): fondo claro, titular sans en
          negritas con la palabra clave en Violeta Eléctrico, y a la derecha una vista previa
          de la app real (Mi lista + semana + receta sugerida) en vez de la foto de referencia
          verde de la marca anterior. */}
      <section className="bg-cream px-6 py-16 sm:px-10 sm:py-20 lg:px-16">
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <span className="badge-brand">Súper · Plan semanal · Recetas</span>
            <h1 className="max-w-xl text-5xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Tu casa, <span className="text-[#8a4fe8]">organizada</span> y sin esfuerzo.
            </h1>
            <p className="max-w-lg text-base text-ink-soft sm:text-lg">
              Planea, compra y recibe tu súper, todo en un solo lugar. Productos de calidad,
              recetas y una casa más en orden.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <Link href="/registro" className="btn-primary !px-7 !py-3 !text-base">
                Crear cuenta gratis
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-black/10 bg-white px-7 py-3 text-sm font-bold text-ink transition hover:border-brand hover:text-brand-dark"
              >
                Ver cómo funciona
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-[#2a1422] p-6 text-cream shadow-[0_30px_60px_-24px_rgba(42,20,34,0.5)] sm:p-7">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Mi lista</span>
                <span className="text-[#b7d1ea]">8 productos</span>
              </div>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                {[
                  { name: "Leche entera", qty: "2 L" },
                  { name: "Aguacate", qty: "3 pza" },
                  { name: "Arroz", qty: "1 kg" },
                ].map((row) => (
                  <div key={row.name} className="flex items-center justify-between border-t border-white/10 pt-3 first:border-t-0 first:pt-0">
                    <span className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#8a4fe8] text-[11px]">
                        ✓
                      </span>
                      {row.name}
                    </span>
                    <span className="text-[#e9e1f4]">{row.qty}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#8a4fe8] p-4 text-white shadow-lg">
                <div className="text-[10px] font-bold uppercase tracking-wide opacity-80">
                  Esta semana
                </div>
                <div className="mt-1.5 font-extrabold">5 de 7 días listos</div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                  Receta sugerida
                </div>
                <div className="mt-1.5 font-extrabold text-ink">Enchiladas verdes</div>
                <div className="text-xs text-ink-soft">35 min · 4 porciones</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative mx-auto flex max-w-[1400px] flex-col gap-16 px-6 py-12 sm:px-10 lg:px-16">
        {/* Herramientas — estilo del mockup: tarjetas con ícono de color, sobre fondo lavanda. */}
        <section className="-mx-6 rounded-2xl bg-brand-light p-6 sm:-mx-10 sm:p-10 lg:-mx-16 lg:p-14">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-brand-text">
            Todo lo de tu súper
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Cuatro herramientas, una sola casa
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((tool) => (
              <div key={tool.title} className="card flex flex-col gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${tool.bg} ${tool.iconDark ? "text-ink" : ""}`}
                >
                  {tool.icon}
                </span>
                <div className="font-extrabold text-ink">{tool.title}</div>
                <p className="text-sm text-ink-soft">{tool.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cómo funciona — numerales grandes en morado, estilo del mockup. */}
        <section id="como-funciona">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-mint-dark">
            Cómo funciona
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Muy simple.
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
            {[
              { n: "01", title: "Planea", text: "Agrega a tu lista, planea tu semana o guarda tus recetas." },
              { n: "02", title: "Revisamos por ti", text: "Armamos tu pedido con tu lista, tu plan y tu historial." },
              { n: "03", title: "Recíbelo en casa", text: "Pedido automático a tu súper, en el horario que prefieras." },
            ].map((step) => (
              <div key={step.n} className="flex flex-col gap-3 border-t-2 border-ink pt-4">
                <span className="text-2xl font-extrabold text-[#8a4fe8]">{step.n}</span>
                <div className="font-extrabold text-ink">{step.title}</div>
                <p className="text-sm text-ink-soft">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Funcionalidades — tarjetas de color oscuras, estilo del mockup (reemplaza las
            capturas de pantalla estáticas, que se desactualizan cada vez que cambia la UI). */}
        <section
          id="funcionalidades"
          className="-mx-6 rounded-2xl bg-[#2a1422] p-6 sm:-mx-10 sm:p-10 lg:-mx-16 lg:p-14"
        >
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#b7d1ea]">
            Funcionalidades
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-cream sm:text-5xl">
            Todo lo que hace por ti
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              { bg: "#5b2366", icon: "🛒", title: "Pedir el súper", text: "Arma tu pedido con tu lista, tu semana planeada y tu último pedido." },
              { bg: "#6e1f45", icon: "📅", title: "Planear tu semana", text: "Desayuno, comida, cena y snacks — generamos la lista de compra sola." },
              { bg: "#8a4fe8", icon: "📖", title: "Recetario", text: "Tus recetas de siempre, o súbelas por foto, PDF o link y las leemos por ti." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl p-6" style={{ background: item.bg }}>
                <span className="text-2xl">{item.icon}</span>
                <div className="mt-3 font-extrabold text-white">{item.title}</div>
                <p className="mt-1 text-sm text-white/80">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA final — captura real y actual del dashboard, sobre fondo Violeta Eléctrico. */}
        <section className="grid items-center gap-10 rounded-2xl bg-[#8a4fe8] p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
              ¿Le damos una organizada a tu casa?
            </h2>
            <ul className="flex flex-col gap-2.5 text-[15px] text-white">
              {["Planea tus comidas", "Arma tu pedido en minutos", "Repite tu último pedido fácil"].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2a1422] text-xs text-cream">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap items-center gap-6">
              <Link
                href="/registro"
                className="inline-flex items-center justify-center rounded-full bg-[#2a1422] px-7 py-3 text-sm font-bold text-cream shadow-lg transition hover:-translate-y-0.5 hover:bg-black"
              >
                Empezar ahora
              </Link>
              <Link
                href="/login"
                className="text-sm font-bold uppercase tracking-wide text-white underline underline-offset-4"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
          <div className="relative">
            <div
              aria-hidden
              className="absolute -right-4 -bottom-4 h-full w-full rounded-sm bg-[#2a1422]/20 sm:-right-6 sm:-bottom-6"
            />
            <div className="relative overflow-hidden rounded-sm shadow-[0_1px_2px_rgba(0,0,0,0.2),0_20px_50px_-20px_rgba(28,35,51,0.4)]">
              <Image
                src="/landing-screenshot-v3.png"
                alt="Pantalla de inicio de supercasa, con los accesos a Pedir el súper, Planear tu semana y Recetario"
                width={1400}
                height={1129}
                className="h-auto w-full"
              />
            </div>
          </div>
        </section>

        {/* Contacto — alargada y debajo del CTA, no metida en la mitad de la columna, para que
            el formulario respire y no compita con el botón de "Empezar ahora" de arriba. */}
        <section className="rounded-2xl bg-sun-light p-10 shadow-[0_30px_60px_-24px_rgba(28,35,51,0.3)] lg:p-14">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            ¿Prefieres que te contactemos nosotros?
          </h2>
          <p className="mt-2 max-w-md text-[15px] text-ink-soft">
            Déjanos tus datos y te buscamos para ayudarte a empezar.
          </p>
          <div className="mt-6">
            <LeadForm />
          </div>
        </section>
      </div>
    </div>
  );
}
