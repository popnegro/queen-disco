import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { EVENT, TICKETS, money, rrppName } from "@/lib/queen";
import { MapPin, Clock } from "lucide-react";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => ({
    rrpp: typeof search.rrpp === "string" ? search.rrpp : "CASA",
  }),
  component: Home,
});

function Home() {
  const { rrpp } = Route.useSearch();
  const seller = rrppName(rrpp);
  const navigate = useNavigate();

  return (
    <main>
      <header className="flex items-center justify-between px-5 pt-6">
        <p className="font-display text-xl font-bold tracking-tight">QUEEN</p>
        <p className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
          Vendido por <span className="text-fg">{seller.name}</span>
        </p>
      </header>

      <section className="px-5 pt-6">
        <p className="text-xs uppercase tracking-[0.22em] text-primary">Noche de sábado</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold leading-none">{EVENT.name}</h1>
        <p className="mt-3 text-lg text-muted">{EVENT.night}</p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-primary" aria-hidden />
            {EVENT.venue}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-primary" aria-hidden />
            Puertas {EVENT.doors}
          </span>
        </div>
      </section>

      <section className="mt-8 space-y-3 px-5">
        {TICKETS.map((t) => (
          <article key={t.id} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">{t.name}</h2>
                <p className="mt-1 text-sm text-muted">{t.note}</p>
                <p className="mt-2 text-xs text-muted">
                  {t.left < 20 ? `Quedan ${t.left}` : "Disponible"} · Transferencia
                </p>
              </div>
              <p className="font-display text-2xl font-bold text-primary">{money(t.price)}</p>
            </div>
            <button
              type="button"
              className="mt-4 h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink active:scale-[0.98]"
              onClick={() =>
                navigate({
                  to: "/comprar",
                  search: { tipo: t.id, rrpp: seller.code },
                })
              }
            >
              Elegir
            </button>
          </article>
        ))}
      </section>

      <p className="px-5 pt-6 text-center text-sm text-muted">
        Probá un link de RR.PP.:{" "}
        <Link to="/" search={{ rrpp: "LUCI" }} className="text-primary">
          Lucía
        </Link>
        {" · "}
        <Link to="/" search={{ rrpp: "SOFI" }} className="text-primary">
          Sofía
        </Link>
      </p>
    </main>
  );
}
