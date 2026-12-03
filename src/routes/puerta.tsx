import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { findDoor, money, setStatus, ticketById, useOrders } from "@/lib/queen";
import { WifiOff } from "lucide-react";

export const Route = createFileRoute("/puerta")({
  component: Puerta,
});

function Puerta() {
  const orders = useOrders();
  const [q, setQ] = useState("");
  const [offline, setOffline] = useState(false);
  const hits = useMemo(() => (q.trim().length >= 3 ? findDoor(q) : []), [q, orders]);
  const ready = orders.filter((o) => o.status === "aprobada");

  return (
    <main className="px-5 pt-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-primary">Puerta</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Control de acceso</h1>
        </div>
        <button
          type="button"
          onClick={() => setOffline((v) => !v)}
          className={`inline-flex h-11 items-center gap-2 rounded-full px-3 text-xs ${
            offline ? "bg-danger text-fg" : "bg-surface text-muted"
          }`}
        >
          <WifiOff className="size-4" aria-hidden />
          {offline ? "Sin señal" : "Online"}
        </button>
      </div>
      <p className="mt-2 text-sm text-muted">
        Buscá por código (QN-3091) o por DNI. Al marcar ingreso, esa orden no vuelve a pasar.
      </p>
      {offline ? (
        <p className="mt-3 rounded-2xl border border-danger/40 bg-surface p-3 text-sm">
          Contingencia: usá la lista de aprobadas de abajo (queda en el celular). Tachá en papel si
          el equipo se apaga y sincronizá apenas vuelva la red.
        </p>
      ) : null}
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        inputMode="text"
        placeholder="Código o DNI"
        className="mt-4 h-14 w-full rounded-2xl border border-border bg-surface px-4 font-display text-2xl outline-none"
        autoCapitalize="characters"
      />
      <ul className="mt-4 space-y-3">
        {q.trim().length >= 3 && hits.length === 0 ? (
          <li className="text-sm text-muted">Sin coincidencias.</li>
        ) : null}
        {hits.map((o) => {
          const blocked = o.status !== "aprobada";
          return (
            <li key={o.id} className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-display text-2xl font-bold">{o.code}</p>
              <p className="mt-1">
                {o.name} · DNI {o.dni}
              </p>
              <p className="text-sm text-muted">
                {o.qty} × {ticketById(o.ticketId).name} · {money(o.unitPrice * o.qty)}
              </p>
              <p className="mt-1 text-sm capitalize text-primary">{o.status}</p>
              <button
                type="button"
                disabled={blocked}
                className="mt-3 h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink disabled:opacity-40"
                onClick={() => setStatus(o.id, "ingresada")}
              >
                {o.status === "ingresada"
                  ? "Ya ingresó"
                  : o.status === "aprobada"
                    ? "Marcar ingreso"
                    : o.status === "pendiente"
                      ? "Todavía no está aprobada"
                      : "Rechazada"}
              </button>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-8 font-display text-xl font-bold">Aprobadas sin usar · {ready.length}</h2>
      <ul className="mt-3 space-y-2 pb-4">
        {ready.map((o) => (
          <li key={o.id} className="flex items-center justify-between rounded-xl bg-surface px-3 py-3 text-sm">
            <span>
              {o.code}
              <span className="block text-muted">
                {o.name} · {o.dni.slice(-4)}
              </span>
            </span>
            <button type="button" className="text-primary" onClick={() => setQ(o.code)}>
              Abrir
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
