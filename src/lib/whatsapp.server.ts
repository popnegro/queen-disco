import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inputSchema = z.object({
  phone: z.string().min(8).max(20),
  kind: z.enum(["recibido", "aprobada", "rechazada"]),
  name: z.string().min(1).max(80),
  code: z.string().min(3).max(16),
  total: z.string().max(24),
  note: z.string().max(180).optional(),
});

export type WhatsAppResult = {
  configured: boolean;
  sent: boolean;
  to: string;
  text: string;
  error?: string;
};

function toWhatsAppAr(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("54")) d = d.slice(2);
  if (d.startsWith("9") && d.length > 10) d = d.slice(1);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.startsWith("15") && d.length >= 10) d = "11" + d.slice(2);
  return "549" + d;
}

function body(data: z.infer<typeof inputSchema>) {
  if (data.kind === "recibido") {
    return `Queen Disco. ${data.name}, recibimos tu comprobante. Orden ${data.code} por ${data.total}. Te avisamos por acá cuando esté aprobada.`;
  }
  if (data.kind === "aprobada") {
    return `Queen Disco. ${data.name}, tu entrada está aprobada. Código ${data.code}. Total ${data.total}. Mostralo en la puerta.`;
  }
  return `Queen Disco. ${data.name}, no pudimos validar ${data.code}. ${data.note || "Revisá el monto de la transferencia."}`;
}

export const notifyWhatsApp = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => inputSchema.parse(raw))
  .handler(async ({ data }): Promise<WhatsAppResult> => {
    const text = body(data);
    const to = toWhatsAppAr(data.phone);
    const token = process.env.WHATSAPP_TOKEN?.trim();
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
    if (!token || !phoneId) {
      return { configured: false, sent: false, to, text };
    }
    if (to.length < 12 || to.length > 15) {
      return { configured: true, sent: false, to, text, error: "Teléfono inválido para WhatsApp." };
    }
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { preview_url: false, body: text },
      }),
    });
    if (!res.ok) {
      const detail = await res.text();
      return {
        configured: true,
        sent: false,
        to,
        text,
        error: detail.slice(0, 180) || "Meta rechazó el envío.",
      };
    }
    return { configured: true, sent: true, to, text };
  });

export const whatsAppStatus = createServerFn({ method: "GET" }).handler(async () => {
  return {
    configured: Boolean(process.env.WHATSAPP_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()),
  };
});
