import { BRAND } from "@/lib/constants";
import { formatCustomerAddress } from "@/lib/utils";
import { Order } from "@/types/order";

function sanitizePdfText(input: string): string {
  return String(input || "")
    .replace(/৳/g, "BDT ")
    .replace(/[•–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

/**
 * Generates a valid A4 PDF invoice purely on the client (zero server/DB/Cloudinary storage).
 */
export function generateOrderInvoicePdfBlob(order: Order): Blob {
  const cmds: string[] = [];
  let y = 795;

  const text = (x: number, py: number, str: string, size = 10, bold = false) => {
    const font = bold ? "/F2" : "/F1";
    cmds.push(`BT ${font} ${size} Tf 1 0 0 1 ${x} ${py} Tm (${sanitizePdfText(str)}) Tj ET`);
  };

  const line = (x1: number, y1: number, x2: number, y2: number, width = 0.75) => {
    cmds.push(`${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Header
  text(45, y, BRAND.name, 20, true);
  text(430, y, "ORDER INVOICE", 14, true);
  y -= 16;
  text(45, y, BRAND.tagline, 9, false);
  text(430, y, `Order #: ${order.id}`, 9.5, true);
  y -= 13;
  text(45, y, `${BRAND.contact.addressShort}`, 8.5, false);
  text(
    430,
    y,
    `Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString("en-GB")}`,
    8.5,
    false
  );
  y -= 12;
  text(45, y, `WhatsApp: ${BRAND.contact.whatsappDisplay} | ${BRAND.domain}`, 8.5, false);
  text(430, y, "Payment: Cash on Delivery", 8.5, false);

  y -= 14;
  line(45, y, 550, y, 1.2);
  y -= 20;

  // Customer info
  text(45, y, "BILL / SHIP TO:", 9.5, true);
  y -= 14;
  text(45, y, order.customer.fullName, 11, true);
  y -= 14;
  text(45, y, `Phone: ${order.customer.phone}`, 9.5, false);
  if (order.customer.email) {
    text(300, y, `Email: ${order.customer.email}`, 9.5, false);
  }
  y -= 13;

  const addrLines = wrapText(`Address: ${formatCustomerAddress(order.customer)}`, 82);
  for (const addrLine of addrLines) {
    text(45, y, addrLine, 9, false);
    y -= 12;
  }

  const zoneText =
    order.customer.zone === "inside_dhaka" ? "Inside Dhaka City" : "Outside Dhaka";
  text(45, y, `Delivery Zone: ${zoneText}`, 9, false);
  if (order.customer.deliveryNote) {
    text(300, y, `Note: ${order.customer.deliveryNote.slice(0, 42)}`, 9, false);
  }

  y -= 16;
  line(45, y, 550, y, 0.8);
  y -= 15;

  // Table header
  text(45, y, "#", 9, true);
  text(65, y, "Product Item", 9, true);
  text(310, y, "Variant", 9, true);
  text(400, y, "Qty", 9, true);
  text(438, y, "Rate", 9, true);
  text(498, y, "Total", 9, true);
  y -= 8;
  line(45, y, 550, y, 0.8);
  y -= 16;

  // Items
  order.items.forEach((item, idx) => {
    if (y < 120) return;
    const itemNameLines = wrapText(item.name, 42);
    const variantStr = `${item.size} / ${item.color}`.slice(0, 18);
    const itemTotal = item.price * item.quantity;

    text(45, y, String(idx + 1), 9, false);
    text(65, y, itemNameLines[0], 9, true);
    text(310, y, variantStr, 8.5, false);
    text(405, y, String(item.quantity), 9, false);
    text(438, y, `BDT ${item.price}`, 8.5, false);
    text(498, y, `BDT ${itemTotal}`, 9, true);

    for (let i = 1; i < itemNameLines.length; i++) {
      y -= 12;
      text(65, y, itemNameLines[i], 9, true);
    }

    y -= 18;
  });

  y -= 4;
  line(45, y, 550, y, 0.8);
  y -= 18;

  // Totals
  text(390, y, "Subtotal:", 9.5, false);
  text(485, y, `BDT ${order.subtotal}`, 9.5, true);
  y -= 15;

  const delivLabel = order.deliveryFee === 0 ? "FREE" : `BDT ${order.deliveryFee}`;
  text(390, y, "Delivery Fee:", 9.5, false);
  text(485, y, delivLabel, 9.5, true);
  y -= 15;

  if (order.discount > 0) {
    text(390, y, "Discount:", 9.5, false);
    text(485, y, `- BDT ${order.discount}`, 9.5, true);
    y -= 15;
  }

  line(390, y + 6, 550, y + 6, 1);
  y -= 8;
  text(390, y, "Total Payable:", 10.5, true);
  text(485, y, `BDT ${order.total}`, 10.5, true);

  // Footer
  text(45, 55, "Thank you for shopping with ARVYNO! Present this invoice upon delivery.", 8.5, false);
  text(45, 42, `Support WhatsApp: ${BRAND.contact.whatsappDisplay} | ${BRAND.siteUrl}`, 8, false);

  const streamContent = cmds.join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function generateOrderInvoicePdfFile(order: Order): File {
  const blob = generateOrderInvoicePdfBlob(order);
  return new File([blob], `ARVYNO-Invoice-${order.id}.pdf`, {
    type: "application/pdf",
  });
}
