"use server";
import { auth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";
import { createOrderTx } from "@/lib/orders";


export async function placeOrderAction(payload: any) {
  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const session = await auth();
  const data = parsed.data;

  try {
    const order = await createOrderTx({
      userId: (session?.user as any)?.id || null,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      deliveryMethod: data.deliveryMethod,
      addressId: data.addressId || null,
      shippingAddress: data.deliveryMethod === "delivery" ? data.shippingAddress : undefined,
      paymentMethod: data.paymentMethod,
      isGift: data.isGift,
      giftMessage: data.giftMessage,
      giftWrap: data.giftWrap,
      notes: data.notes,
      items: payload.items,
    });
    return { ok: true, code: order.code };
  } catch (e: any) {
    return { error: e.message || "No se pudo procesar el pedido." };
  }
}
