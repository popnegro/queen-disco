import { money, setWa, ticketById, type Order } from "@/lib/queen";
import { notifyWhatsApp } from "@/lib/whatsapp.server";

export async function pingWa(order: Order, kind: "recibido" | "aprobada" | "rechazada", note?: string) {
  const total = money(order.unitPrice * order.qty) + " · " + ticketById(order.ticketId).name;
  try {
    const res = await notifyWhatsApp({
      data: { phone: order.phone, kind, name: order.name, code: order.code, total, note },
    });
    const label = res.sent
      ? `Enviado a +${res.to}`
      : res.error
        ? res.error
        : `Sin token de Meta. Mensaje listo para +${res.to}`;
    setWa(order.id, label);
    return res;
  } catch {
    setWa(order.id, "No se pudo contactar al servidor de avisos.");
    return null;
  }
}
