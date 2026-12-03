import { useEffect, useSyncExternalStore } from "react";

export const EVENT = {
  name: "Queen Disco",
  night: "Sábado 13 dic",
  venue: "Palermo, CABA",
  doors: "00:30",
  alias: "QUEEN.DISCO",
  cbu: "0000003100098765432101",
};

export const RRPP: Record<string, string> = {
  LUCI: "Lucía",
  MATE: "Mateo",
  SOFI: "Sofía",
  CASA: "Queen",
};

export type TicketType = {
  id: string;
  name: string;
  price: number;
  note: string;
  left: number;
};

export const TICKETS: TicketType[] = [
  { id: "early", name: "Early", price: 8000, note: "Ingreso hasta la 01:00", left: 42 },
  { id: "general", name: "General", price: 12000, note: "Acceso toda la noche", left: 180 },
  { id: "vip", name: "VIP", price: 25000, note: "Sector + un trago", left: 8 },
];

export type OrderStatus = "pendiente" | "aprobada" | "ingresada" | "rechazada";

export type Order = {
  id: string;
  code: string;
  rrpp: string;
  ticketId: string;
  qty: number;
  unitPrice: number;
  name: string;
  dni: string;
  phone: string;
  ref: string;
  receiptLabel: string;
  status: OrderStatus;
  note: string;
  createdAt: number;
  usedAt?: number;
  wa?: string;
};

const KEY = "queen-orders-v1";

function seed(): Order[] {
  return [
    {
      id: "QNDEMO1",
      code: "QN-1842",
      rrpp: "LUCI",
      ticketId: "general",
      qty: 2,
      unitPrice: 12000,
      name: "Martina López",
      dni: "40111222",
      phone: "1155550101",
      ref: "OP-88421",
      receiptLabel: "comprobante-martina.jpg",
      status: "pendiente",
      note: "",
      createdAt: 1_735_000_000_000,
    },
    {
      id: "QNDEMO2",
      code: "QN-3091",
      rrpp: "MATE",
      ticketId: "early",
      qty: 1,
      unitPrice: 8000,
      name: "Joaquín Pérez",
      dni: "38999888",
      phone: "1166660202",
      ref: "",
      receiptLabel: "transferencia.png",
      status: "aprobada",
      note: "",
      createdAt: 1_734_990_000_000,
    },
  ];
}

const SEED = seed();
let orders: Order[] = SEED;
const listeners = new Set<() => void>();
let booted = false;

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(orders));
}

function boot() {
  if (booted || typeof localStorage === "undefined") return;
  booted = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) orders = JSON.parse(raw) as Order[];
    else persist();
  } catch {
    orders = SEED;
  }
  emit();
}

export function money(n: number) {
  return "$" + n.toLocaleString("es-AR");
}

export function ticketById(id: string) {
  return TICKETS.find((t) => t.id === id) ?? TICKETS[1];
}

export function rrppName(code: string) {
  const key = code.trim().toUpperCase();
  return RRPP[key] ? { code: key, name: RRPP[key] } : { code: "CASA", name: RRPP.CASA };
}

function code() {
  return "QN-" + String(Math.floor(1000 + Math.random() * 9000));
}

export function listOrders() {
  return orders.slice().sort((a, b) => b.createdAt - a.createdAt);
}

export function getOrder(id: string) {
  return orders.find((o) => o.id === id);
}

export function addOrder(input: Omit<Order, "id" | "code" | "status" | "note" | "createdAt">) {
  boot();
  const order: Order = {
    ...input,
    id: "QN" + Math.random().toString(36).slice(2, 8).toUpperCase(),
    code: code(),
    status: "pendiente",
    note: "",
    createdAt: Date.now(),
  };
  orders = [order, ...orders];
  persist();
  emit();
  return order;
}

export function setStatus(id: string, status: OrderStatus, note = "") {
  boot();
  orders = orders.map((o) =>
    o.id === id
      ? {
          ...o,
          status,
          note,
          usedAt: status === "ingresada" ? Date.now() : o.usedAt,
        }
      : o,
  );
  persist();
  emit();
}

export function setWa(id: string, wa: string) {
  boot();
  orders = orders.map((o) => (o.id === id ? { ...o, wa } : o));
  persist();
  emit();
}

export function findDoor(query: string) {
  const q = query.replace(/\s/g, "").toUpperCase();
  if (!q) return [];
  return listOrders().filter((o) => {
    const dni = o.dni.replace(/\D/g, "");
    return (
      o.code.replace("-", "").includes(q.replace("-", "")) ||
      dni === q ||
      dni.endsWith(q)
    );
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function snapshot() {
  return orders;
}

export function useOrders() {
  const data = useSyncExternalStore(subscribe, snapshot, () => SEED);
  useEffect(() => {
    boot();
  }, []);
  return data;
}
