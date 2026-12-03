import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getOrder, money, rrppName, setStatus, ticketById, useOrders, type OrderStatus } from "@/lib/queen";
import { pingWa } from "@/lib/wa-client";
import { whatsAppStatus } from "@/lib/whatsapp.server";

export const Route = createFileRoute("/admin")({
  component: Admin,
});

const FILTERS: Array<OrderStatus | "todas"> = ["pendiente", "aprobada", "ingresada", "rechazada", "todas"];

function Admin() {
  const orders = useOrders();
  const [filter, setFilter] = useState<OrderStatus | "todas">("pendiente");
  const [note, setNote] = useState<Record<string, string>>({});
  const [configured, setConfigured] = useState<boolean | null>(null);
  const visible = orders.filter((o) => filter === "todas" || o.status === filter);

  useEffect(() => {
    whatsAppStatus()
      .then((s) => setConfigured(s.configured))
      .catch(() => setConfigured(false));
  }, []);

  async function decide(id: string, status: "aprobada" | "rechazada") {
    const reason = note[id] || "Monto incorrecto";
    setStatus(id, status, status === "rechazada" ? reason : "");
    const order = getOrder(id);
    if (order) await pingWa(order, status, status === "rechazada" ? reason : undefined);
  }

  return (
    <main className="px-5 pt-6">
      <p className="text-xs uppercase tracking-[0.2em] text-primary">Backoffice</p>
      <h1 className="mt-1 font-display text-3xl font-bold">Validar transferencias</h1>
      <p className="mt-2 text-sm text-muted">
        {configured
          ? "WhatsApp Business conectado. Aprobar o rechazar manda el aviso al número del comprador."
          : "WhatsApp en modo preparación: falta WHATSAPP_TOKEN y WHATSAPP_PHONE_NUMBER_ID en el servidor. El texto del mensaje igual queda guardado en la orden."}
      </p>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`h-10 shrink-0 rounded-full px-4 text-sm capitalize ${
              filter === f ? "bg-primary text-primary-ink" : "bg-surface text-muted"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <ul className="mt-4 space-y-3">
        {visible.length === 0 ? (
          <li className="rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
            Nada en este estado.
          </li>
        ) : (
          visible.map((o) => {
            const t = ticketById(o.ticketId);
            return (
              <li key={o.id} className="rounded-2xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{o.name}</p>
                    <p className="text-sm text-muted">
                      DNI {o.dni} · {o.qty} × {t.name}
                    </p>
                    <p className="text-sm text-muted">
                      {money(o.unitPrice * o.qty)} · {rrppName(o.rrpp).name} · {o.receiptLabel}
                    </p>
                    {o.ref ? <p className="text-sm text-muted">Op. {o.ref}</p> : null}
                    <p className="mt-1 font-display text-lg">{o.code}</p>
                  </div>
                  <span className="text-xs capitalize text-primary">{o.status}</span>
                </div>
                {o.status === "pendiente" ? (
                  <div className="mt-3 space-y-2">
                    <input
                      value={note[o.id] ?? ""}
                      onChange={(e) => setNote({ ...note, [o.id]: e.target.value })}
                      placeholder="Motivo si rechazás"
                      className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className="h-11 rounded-xl bg-primary font-semibold text-primary-ink"
                        onClick={() => decide(o.id, "aprobada")}
                      >
                        Aprobar
                      </button>
                      <button
                        type="button"
                        className="h-11 rounded-xl border border-danger text-danger"
                        onClick={() => decide(o.id, "rechazada")}
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    to="/orden/$id"
                    params={{ id: o.id }}
                    className="mt-3 inline-block text-sm text-primary"
                  >
                    Ver entrada
                  </Link>
                )}
              </li>
            );
          })
        )}
      </ul>
    </main>
  );
}
