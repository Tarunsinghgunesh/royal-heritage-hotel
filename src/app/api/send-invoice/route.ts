import { NextResponse } from "next/server";
import { Resend } from "resend";
import { TapServeOrder } from "@/types/tapserve";
import { buildTapServeInvoicePdf } from "@/utils/pdfInvoice";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      order: TapServeOrder;
      hotelName?: string;
      city?: string;
      phone?: string;
      email?: string;
    };

    const {
      order,
      hotelName = "The Grand Barso",
      city = "NH-21, Agra-Jaipur Road, Bharatpur, Rajasthan",
      phone = "+91 98290 45108",
      email = "concierge@grandbarso.in",
    } = body;

    if (!order || !order.id) {
      return NextResponse.json(
        { ok: false, error: "Missing order payload" },
        { status: 400 }
      );
    }

    const toEmail = order.guestEmail?.trim() || "guest@grandbarso.in";
    const doc = buildTapServeInvoicePdf(order, hotelName, city, phone, email);
    const pdfArrayBuffer = doc.output("arraybuffer");
    const pdfBase64 = Buffer.from(pdfArrayBuffer).toString("base64");

    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

    if (!resendApiKey) {
      return NextResponse.json({
        ok: true,
        mode: "demo-simulated",
        toEmail,
        invoiceNumber: `INV-${order.id}`,
        message: `Invoice PDF generated & queued for ${toEmail} (set RESEND_API_KEY in .env.local for live SMTP/Resend delivery).`,
      });
    }

    const resend = new Resend(resendApiKey);
    const { data, error } = await resend.emails.send({
      from: `${hotelName} <${fromEmail}>`,
      to: [toEmail],
      subject: `Tax Invoice INV-${order.id} — ${hotelName} x TapServe`,
      html: `
        <div style="font-family: Georgia, serif; background: #0C1220; color: #F8F5EF; padding: 28px; border-radius: 14px; border: 1px solid #C6A65A;">
          <h2 style="color: #EAD9A6; margin: 0 0 8px;">${hotelName} &times; TapServe</h2>
          <p style="color: #cbd5e1; font-size: 13px; margin: 0 0 18px;">Namaste ${order.guestName}, thank you for dining at ${order.sourceLabel}.</p>
          <div style="background: #121B2F; padding: 16px; border-radius: 10px; border: 1px solid rgba(198,166,90,0.35);">
            <p style="margin: 4px 0; font-size: 13px;"><strong>Invoice:</strong> INV-${order.id}</p>
            <p style="margin: 4px 0; font-size: 13px;"><strong>Total Paid:</strong> INR ${order.totalAmount}</p>
            <p style="margin: 4px 0; font-size: 13px;"><strong>Status:</strong> ${order.paymentStatus.toUpperCase()}</p>
          </div>
          <p style="color: #C6A65A; font-size: 12px; margin-top: 18px;">Your luxury PDF Tax Invoice is attached to this email.</p>
        </div>
      `,
      attachments: [
        {
          filename: `${order.id}-Grand-Barso-Invoice.pdf`,
          content: pdfBase64,
        },
      ],
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "resend-live",
      emailId: data?.id,
      toEmail,
      invoiceNumber: `INV-${order.id}`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to send invoice",
      },
      { status: 500 }
    );
  }
}
