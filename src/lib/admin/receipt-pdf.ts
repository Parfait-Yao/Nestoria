import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface ReceiptData {
  agencyName: string;
  agencyPhone?: string | null;
  agencyAddress?: string | null;
  receiptNumber: string;
  locataireName: string;
  propertyTitle: string;
  propertyAddress: string;
  amount: number;
  dueDate: Date;
  paidDate: Date;
}

const A4 = [595.28, 841.89] as const;

/**
 * pdf-lib's standard fonts use WinAnsi encoding, which lacks the narrow
 * no-break space (U+202F) that Node's ICU inserts as the fr-FR thousands
 * separator (and some locale date formats) — drawText throws on it
 * otherwise. Normalize every dynamic/locale-formatted string before it
 * reaches drawText.
 */
function sanitizeForPdf(text: string): string {
  return text.replace(/[    ]/g, " ");
}

export async function generateReceiptPdf(data: ReceiptData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([...A4]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const ink = rgb(0.11, 0.11, 0.13);
  const muted = rgb(0.4, 0.4, 0.42);
  const accent = rgb(0.31, 0.25, 0.94); // indigo-500

  let y = 780;
  const left = 56;
  const right = 595.28 - 56;

  const amountFmt = sanitizeForPdf(new Intl.NumberFormat("fr-FR").format(data.amount)) + " FCFA";
  const dateFmt = (d: Date) => sanitizeForPdf(d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }));

  page.drawText(sanitizeForPdf(data.agencyName), { x: left, y, size: 18, font: bold, color: accent });
  y -= 20;
  if (data.agencyAddress) {
    page.drawText(sanitizeForPdf(data.agencyAddress), { x: left, y, size: 10, font, color: muted });
    y -= 14;
  }
  if (data.agencyPhone) {
    page.drawText(sanitizeForPdf(data.agencyPhone), { x: left, y, size: 10, font, color: muted });
    y -= 14;
  }

  y -= 20;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 1, color: rgb(0.85, 0.85, 0.87) });
  y -= 34;

  page.drawText("QUITTANCE DE LOYER", { x: left, y, size: 20, font: bold, color: ink });
  y -= 18;
  page.drawText(`N° ${data.receiptNumber}`, { x: left, y, size: 10, font, color: muted });
  y -= 40;

  const row = (label: string, value: string) => {
    page.drawText(label, { x: left, y, size: 11, font, color: muted });
    page.drawText(value, { x: left + 180, y, size: 11, font: bold, color: ink });
    y -= 24;
  };

  row("Locataire", data.locataireName);
  row("Bien loué", data.propertyTitle);
  row("Adresse", data.propertyAddress);
  row("Échéance", dateFmt(data.dueDate));
  row("Date de paiement", dateFmt(data.paidDate));

  y -= 16;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 1, color: rgb(0.85, 0.85, 0.87) });
  y -= 34;

  page.drawText("Montant reçu", { x: left, y, size: 12, font, color: muted });
  page.drawText(amountFmt, { x: left + 180, y, size: 16, font: bold, color: accent });
  y -= 60;

  page.drawText(
    `Nous certifions par la présente avoir reçu de ${data.locataireName} la somme de ${amountFmt} ` +
      `au titre du loyer échu le ${dateFmt(data.dueDate)} pour le bien "${data.propertyTitle}".`,
    { x: left, y, size: 10, font, color: ink, maxWidth: right - left, lineHeight: 15 }
  );

  page.drawText(`Document généré le ${dateFmt(new Date())}.`, {
    x: left,
    y: 60,
    size: 8,
    font,
    color: muted,
  });

  return doc.save();
}
