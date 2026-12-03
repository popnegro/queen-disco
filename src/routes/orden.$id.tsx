import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Check, X, Ticket } from "lucide-react";
import { getOrder, money, ticketById, useOrders } from "@/lib/queen";
import { CodeMark } from "@/components/code-mark";

export const Route = createFileRoute("/orden/$id")({
  component: Orden,
});

const COPY: Record<string, { title: string; body: string }> = {
  pendiente: {
    title: "Comprobante recibido",
    body: "En la demo, validá esta orden desde Validar. En el local real el aviso llega por WhatsApp.",
  },
  aprobada: {
    title: "Entrada aprobada",
    body: "Mostrá este código en puerta. Se marca usada una sola vez.",
  },
  ingresada: {
    title: "Ya ingresaste",
    body: "Este código quedó usado. No sirve para otra persona.",
  },
  rechazada: {
    title: "Comprobante rechazado",
    body: "El monto o la transferencia no coinciden. Escribile a quien te pasó el link.",
  },
};

function Orden() {
  const { id } = Route.useParams();
  useOrders();
  const order = getOrder(id);

  if (!order) {
    return (
      <main className="px-5 pt-16 text-center">
        <p>No encontramos esa orden en este dispositivo.</p>
        <Link to="/" search={{ rrpp: "CASA" }} className="mt-4 inline-block text-primary">
          Volver al evento
        </Link>
      </main>
    );
  }

  const ticket = ticketById(order.ticketId);
  const copy = COPY[order.status];
  const Icon =
    order.status === "aprobada" ? Check : order.status === "rechazada" ? X : order.status === "ingresada" ? Ticket : Clock;

  return (
    <main className="px-5 pt-8">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-surface text-primary">
          <Icon className="size-7" aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold">{copy.title}</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">{copy.body}</p>
      </div>

      <article className="mt-6 rounded-2xl border border-border bg-surface p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Orden {order.id}</p>
        <p className="mt-2 font-display text-4xl font-extrabold tracking-wide">{order.code}</p>
        {(order.status === "aprobada" || order.status === "ingresada") && (
          <div className="mt-4 flex justify-center">
            <CodeMark value={order.code} dim={order.status === "ingresada"} />
          </div>
        )}
        <dl className="mt-5 space-y-2 text-sm">
          <Row k="Titular" v={order.name} />
          <Row k="DNI" v={order.dni} />
          <Row k="Entrada" v={`${order.qty} × ${ticket.name}`} />
          <Row k="Total" v={money(order.unitPrice * order.qty)} />
          <Row k="Estado" v={order.status} />
        </dl>
        {order.note ? <p className="mt-3 text-sm text-danger">{order.note}</p> : null}
        {order.wa ? <p className="mt-3 text-sm text-muted">WhatsApp: {order.wa}</p> : null}
      </article>
    </main>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="capitalize">{v}</dd>
    </div>
  );
}
