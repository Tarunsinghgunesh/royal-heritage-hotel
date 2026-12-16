import { jsPDF } from "jspdf";
import { TapServeOrder } from "@/types/tapserve";

function inrAscii(amount: number): string {
  return `INR ${Math.round(amount).toLocaleString("en-IN")}`;
}

export function buildTapServeInvoicePdf(
  order: TapServeOrder,
  hotelName = "The Grand Barso",
  city = "NH-21, Agra-Jaipur Road, Bharatpur, Rajasthan",
  hotelPhone = "+91 98290 45108",
  hotelEmail = "concierge@grandbarso.in"
): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // Deep Navy Header Banner (#0C1220)
  doc.setFillColor(12, 18, 32);
  doc.rect(0, 0, pageW, 130, "F");

  // Royal Gold Accent Strip (#C6A65A)
  doc.setFillColor(198, 166, 90);
  doc.rect(0, 130, pageW, 4, "F");

  doc.setTextColor(234, 217, 166);
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text(`${hotelName} x TapServe`, 42, 52);

  doc.setTextColor(220, 226, 238);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`${city}`, 42, 71);
  doc.text(`${hotelPhone} • ${hotelEmail} • GSTIN: 08AABCG8192K1Z9`, 42, 86);
  doc.text("TAX INVOICE & DIGITAL HOSPITALITY RECEIPT", 42, 102);

  // Invoice Meta Box Right
  doc.setTextColor(198, 166, 90);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`INV-${order.id}`, pageW - 42, 54, { align: "right" });
  doc.setTextColor(220, 226, 238);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    `Date: ${new Date(order.createdAt).toLocaleString("en-IN")}`,
    pageW - 42,
    72,
    { align: "right" }
  );
  doc.text(
    `Status: ${order.paymentStatus.toUpperCase()} (${order.paymentChannel.toUpperCase()})`,
    pageW - 42,
    88,
    { align: "right" }
  );

  // Guest & Location Card
  doc.setFillColor(248, 246, 241);
  doc.roundedRect(42, 155, pageW - 84, 72, 8, 8, "F");
  doc.setTextColor(12, 18, 32);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("GUEST DETAILS", 58, 176);
  doc.text("TABLE / SUITE", pageW - 180, 176);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${order.guestName}`, 58, 194);
  doc.text(
    `${order.guestMobile} • ${order.guestEmail || "guest@grandbarso.in"}`,
    58,
    210
  );

  doc.setFont("helvetica", "bold");
  doc.setTextColor(155, 125, 57);
  doc.setFontSize(13);
  doc.text(order.sourceLabel, pageW - 180, 198);

  // Itemized Table Header
  let y = 256;
  doc.setFillColor(12, 18, 32);
  doc.rect(42, y, pageW - 84, 26, "F");
  doc.setTextColor(234, 217, 166);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("ITEM DESCRIPTION", 54, y + 17);
  doc.text("QTY", 330, y + 17, { align: "right" });
  doc.text("RATE", 420, y + 17, { align: "right" });
  doc.text("AMOUNT", pageW - 54, y + 17, { align: "right" });

  y += 38;
  doc.setTextColor(20, 26, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  order.items.forEach((item, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(250, 249, 246);
      doc.rect(42, y - 13, pageW - 84, 22, "F");
    }
    doc.text(`${item.name} (${item.isVeg ? "Veg" : "Non-Veg"})`, 54, y);
    doc.text(String(item.qty), 330, y, { align: "right" });
    doc.text(inrAscii(item.unitPrice), 420, y, { align: "right" });
    doc.text(inrAscii(item.unitPrice * item.qty), pageW - 54, y, {
      align: "right",
    });
    y += 24;
  });

  // Totals Breakdown
  y += 12;
  doc.setDrawColor(198, 166, 90);
  doc.line(42, y, pageW - 42, y);
  y += 22;

  const drawRow = (label: string, val: string, bold = false, gold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 12 : 10);
    if (gold) doc.setTextColor(155, 125, 57);
    else doc.setTextColor(20, 26, 40);
    doc.text(label, 310, y);
    doc.text(val, pageW - 54, y, { align: "right" });
    y += bold ? 24 : 18;
  };

  drawRow("Subtotal", inrAscii(order.subtotal));
  if (order.discountAmount > 0) {
    drawRow(
      `Direct / Coupon Discount (${order.couponApplied || "5% Direct"})`,
      `- ${inrAscii(order.discountAmount)}`,
      false,
      true
    );
  }
  drawRow("CGST + SGST (5%)", inrAscii(order.gstAmount));
  drawRow("TOTAL PAID / PAYABLE", inrAscii(order.totalAmount), true, true);

  // QR Verification Footer Badge
  y += 16;
  doc.setFillColor(12, 18, 32);
  doc.roundedRect(42, y, pageW - 84, 72, 8, 8, "F");
  doc.setDrawColor(198, 166, 90);
  doc.roundedRect(54, y + 12, 48, 48, 4, 4, "S");
  doc.setFillColor(198, 166, 90);
  doc.rect(62, y + 20, 10, 10, "F");
  doc.rect(84, y + 20, 10, 10, "F");
  doc.rect(62, y + 42, 10, 10, "F");
  doc.rect(74, y + 32, 8, 8, "F");
  doc.rect(86, y + 42, 8, 8, "F");

  doc.setTextColor(234, 217, 166);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("VERIFIED TAPSERVE DIGITAL TAX INVOICE", 118, y + 30);
  doc.setTextColor(210, 216, 228);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Verification Code: TS-VERIFIED-${order.id} • Thank you for dining with ${hotelName}.`,
    118,
    y + 48
  );

  return doc;
}

export function downloadOrderInvoicePdf(
  order: TapServeOrder,
  hotelName?: string,
  city?: string,
  hotelPhone?: string,
  hotelEmail?: string
): void {
  const doc = buildTapServeInvoicePdf(order, hotelName, city, hotelPhone, hotelEmail);
  doc.save(`${order.id}-${(hotelName || "TapServe").replace(/\s+/g, "-")}-Invoice.pdf`);
}

export function buildWhatsAppBillUrl(
  order: TapServeOrder,
  hotelName = "The Grand Barso"
): string {
  const itemLines = order.items
    .map((i) => `• ${i.qty}x ${i.name} — INR ${i.unitPrice * i.qty}`)
    .join("\n");

  const text = [
    `*${hotelName} x TapServe Receipt*`,
    `Invoice: INV-${order.id}`,
    `Location: ${order.sourceLabel}`,
    `Guest: ${order.guestName}`,
    ``,
    itemLines,
    ``,
    `Subtotal: INR ${order.subtotal}`,
    order.discountAmount > 0
      ? `Discount (${order.couponApplied || "Direct"}): -INR ${order.discountAmount}`
      : null,
    `GST (5%): INR ${order.gstAmount}`,
    `*Total: INR ${order.totalAmount}* (${order.paymentStatus.toUpperCase()})`,
    ``,
    `Thank you for visiting ${hotelName}!`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  const cleanPhone = order.guestMobile.replace(/\D/g, "");
  const phonePrefix =
    cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone || "";
  return `https://wa.me/${phonePrefix}?text=${encodeURIComponent(text)}`;
}
