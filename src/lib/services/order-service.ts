import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import { CartItem } from "@/types/cart";
import { DELIVERY_CONFIG } from "@/lib/constants";
import { CustomerInfo, DeliveryZone, Order, OrderStatus } from "@/types/order";
import { generateOrderId } from "@/lib/utils";

// Local backup cache so invoice reload succeeds even if offline
const ORDERS_STORAGE_KEY = "arvyno_guest_orders";

function mapApiOrder(raw: Record<string, unknown>): Order {
  const shipping = (raw.shippingAddress || {}) as Record<string, unknown>;
  const rawItems = Array.isArray(raw.items)
    ? (raw.items as Record<string, unknown>[])
    : [];
  const rawStatus = String(raw.status || "Pending").toLowerCase();
  const statusMap: Record<string, OrderStatus> = {
    pending: "pending",
    confirmed: "confirmed",
    processing: "processing",
    shipped: "shipped",
    delivered: "delivered",
    cancelled: "cancelled",
  };

  return {
    id: String(raw.orderNumber || raw._id || ""),
    customer: {
      fullName: String(shipping.name || shipping.fullName || "Customer"),
      phone: String(shipping.phone || shipping.phoneNumber || ""),
      email: typeof shipping.email === "string" ? shipping.email : undefined,
      address: String(shipping.address || ""),
      city: String(shipping.city || "Dhaka"),
      zone:
        raw.deliveryZone === "outside_dhaka" ? "outside_dhaka" : "inside_dhaka",
      postalCode:
        typeof shipping.postalCode === "string"
          ? shipping.postalCode
          : undefined,
      deliveryNote:
        typeof shipping.notes === "string" ? shipping.notes : undefined,
    },
    items: rawItems.map((it, idx) => ({
      id: `${String(it.product || idx)}_${String(it.size || "")}_${String(it.color || "")}`,
      productId: String(it.product || ""),
      slug: String(it.slug || ""),
      name: String(it.name || "Product"),
      price: Number(it.price || 0),
      image: String(it.image || "/images/banners/banner-1.png"),
      size: String(it.size || "Standard"),
      color: String(it.color || "Default"),
      quantity: Number(it.quantity || 1),
      maxStock: Number(it.quantity || 1),
    })),
    subtotal: Number(raw.subtotal || 0),
    deliveryFee: Number(raw.shippingCost ?? raw.deliveryFee ?? 0),
    discount: Number(raw.discount || 0),
    total: Number(raw.totalAmount ?? raw.total ?? 0),
    paymentMethod: "cod",
    status: statusMap[rawStatus] || "pending",
    createdAt: String(raw.createdAt || new Date().toISOString()),
  };
}

function saveLocalOrderBackup(order: Order) {
  if (typeof window === "undefined") return;
  try {
    const existing: Order[] = JSON.parse(
      localStorage.getItem(ORDERS_STORAGE_KEY) || "[]"
    );
    const filtered = existing.filter((o) => o.id !== order.id);
    filtered.unshift(order);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // ignore storage quota errors
  }
}

export async function createOrder(
  customer: CustomerInfo,
  items: CartItem[]
): Promise<Order> {
  if (!items || items.length === 0) {
    throw new Error("Cannot create an order with an empty cart.");
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let deliveryFee =
    customer.zone === "inside_dhaka"
      ? DELIVERY_CONFIG.insideDhaka
      : DELIVERY_CONFIG.outsideDhaka;

  if (subtotal >= DELIVERY_CONFIG.freeDeliveryThreshold) {
    deliveryFee = 0;
  }

  const discount = 0;
  const total = subtotal + deliveryFee - discount;

  const fullAddressParts = [
    customer.address,
    customer.union,
    customer.upazila,
    customer.division,
  ].filter(Boolean);

  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

  try {
    const res = await fetch(`${apiUrl}/order/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(vendorId ? { vendor: vendorId } : {}),
        source: "WEBSITE",
        items: items.map((item) => ({
          product: item.productId,
          name: item.name,
          slug: item.slug,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        shippingAddress: {
          fullName: customer.fullName,
          phoneNumber: customer.phone,
          email: customer.email || "",
          detailedAddress: fullAddressParts.join(", "),
          district: customer.city,
          postalCode: customer.postalCode || "",
          country: "Bangladesh",
          notes: customer.deliveryNote || "",
        },
        deliveryZone: customer.zone as DeliveryZone,
        paymentMethod: "COD",
        subtotal,
        shippingCost: deliveryFee,
        deliveryFee,
        discount,
        totalAmount: total,
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        data?: { order?: Record<string, unknown> };
      };
      if (json?.data?.order) {
        const mapped = mapApiOrder(json.data.order);
        saveLocalOrderBackup(mapped);
        return mapped;
      }
    } else {
      const errJson = (await res.json().catch(() => ({}))) as {
        message?: string;
      };
      if (errJson?.message) {
        throw new Error(errJson.message);
      }
    }
  } catch (err) {
    if (err instanceof Error && !err.message.toLowerCase().includes("fetch")) {
      throw err;
    }
  }

  const fallbackOrder: Order = {
    id: generateOrderId(),
    customer,
    items,
    subtotal,
    deliveryFee,
    discount,
    total,
    paymentMethod: "cod",
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };
  saveLocalOrderBackup(fallbackOrder);
  return fallbackOrder;
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const apiUrl = getStorefrontApiUrl();

  try {
    const res = await fetch(`${apiUrl}/order/${encodeURIComponent(orderId)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: Record<string, unknown> };
      if (json?.data && (json.data._id || json.data.orderNumber)) {
        return mapApiOrder(json.data);
      }
    }
  } catch {
    // Fallback to localStorage backup
  }

  if (typeof window !== "undefined") {
    try {
      const orders: Order[] = JSON.parse(
        localStorage.getItem(ORDERS_STORAGE_KEY) || "[]"
      );
      return orders.find((o) => o.id === orderId) || null;
    } catch {
      return null;
    }
  }
  return null;
}

export { formatOrderForWhatsApp, generateWhatsAppOrderUrl } from "@/lib/utils";
