import { db } from "@/db";
import { orders, orderItems, payments, productVariants } from "@/db/schema";
import { eq } from "drizzle-orm";

export function generateOrderCode() {
  const y = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DS-${y}-${rand}`;
}

export async function createOrderTx(input: {
  userId?: string | null;
  customerName: string; customerEmail: string; customerPhone: string;
  deliveryMethod: "delivery" | "pickup";
  addressId?: string | null;
  shippingAddress?: any;
  paymentMethod: "yape" | "plin" | "card" | "cash_store" | "simulated";
  isGift: boolean; giftMessage?: string; giftWrap: boolean; notes?: string;
  items: { variantId: string; quantity: number; unitPrice: number; productName: string; variantLabel: string }[];
}) {
  const subtotal = input.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const baseShipping = input.deliveryMethod === "pickup" ? 0 : (subtotal >= 150 ? 0 : 10);
  const shippingCost = baseShipping + (input.giftWrap ? 8 : 0);
  const total = subtotal + shippingCost;
  const code = generateOrderCode();

  return await db.transaction(async (tx) => {
    // stock check & decrement
    for (const item of input.items) {
      const [v] = await tx.select().from(productVariants).where(eq(productVariants.id, item.variantId)).limit(1);
      if (!v) throw new Error("Variante no encontrada");
      if (v.stock < item.quantity) throw new Error(`Stock insuficiente para ${item.productName} (${item.variantLabel})`);
      await tx.update(productVariants).set({ stock: v.stock - item.quantity }).where(eq(productVariants.id, item.variantId));
    }

    const [order] = await tx.insert(orders).values({
      code, userId: input.userId || null,
      customerName: input.customerName, customerEmail: input.customerEmail, customerPhone: input.customerPhone,
      status: "paid", deliveryMethod: input.deliveryMethod, addressId: input.addressId || null,
      shippingAddress: input.shippingAddress || null,
      subtotal: String(subtotal), shippingCost: String(shippingCost), total: String(total),
      notes: input.notes, isGift: input.isGift, giftMessage: input.giftMessage, giftWrap: input.giftWrap,
    }).returning();

    for (const item of input.items) {
      await tx.insert(orderItems).values({
        orderId: order.id, variantId: item.variantId, productName: item.productName,
        variantLabel: item.variantLabel, quantity: item.quantity,
        unitPrice: String(item.unitPrice), lineTotal: String(item.unitPrice * item.quantity),
      });
    }

    await tx.insert(payments).values({
      orderId: order.id, method: input.paymentMethod, status: "paid",
      amount: String(total), provider: process.env.PAYMENT_PROVIDER || "simulated",
      providerRef: `SIM-${Date.now()}`, paidAt: new Date(),
    });

    return order;
  });
}
