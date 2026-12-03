import { describe, expect, it } from "vitest";
import type { Invoice } from "@/types/domain";
import { summarizeInvoices } from "./invoice-summary";

const inv = (o: Partial<Invoice>): Invoice => ({ id: "i", number: "INV-1", status: "OPEN", clientId: "c", projectId: null, issueDate: "", dueDate: "", currency: "usd", subtotalCents: 0, taxCents: 0, discountCents: 0, totalCents: 10000, notes: null, sentAt: null, paidAt: null, voidedAt: null, pdfUrl: null, pdfGeneratedAt: null, createdAt: "", items: [], payments: [], ...o });

describe("summarizeInvoices", () => {
  it("sums paid, awaiting and draft separately and ignores void invoices", () => {
    const s = summarizeInvoices([inv({ status: "PAID", totalCents: 5000 }), inv({ status: "PAID", totalCents: 2500 }), inv({ status: "OPEN", totalCents: 10000 }), inv({ status: "DRAFT", totalCents: 700 }), inv({ status: "VOID", totalCents: 99999 })]);
    expect(s).toMatchObject({ currency: "usd", paidCents: 7500, awaitingCents: 10000, draftCents: 700, counts: { paid: 2, awaiting: 1, draft: 1 }, considered: 4, mixedCurrencies: false });
  });
  it("returns null when there is nothing to chart (no invoices, or only void ones)", () => {
    expect(summarizeInvoices([])).toBeNull();
    expect(summarizeInvoices([inv({ status: "VOID" })])).toBeNull();
  });
  it("never adds different currencies: the most common one wins and mixed is flagged", () => {
    const s = summarizeInvoices([inv({ currency: "usd", totalCents: 100 }), inv({ currency: "usd", totalCents: 200 }), inv({ currency: "eur", totalCents: 99999 })])!;
    expect(s).toMatchObject({ currency: "usd", awaitingCents: 300, mixedCurrencies: true, considered: 2 });
  });
  it("breaks a currency tie deterministically (alphabetical)", () => {
    expect(summarizeInvoices([inv({ currency: "usd" }), inv({ currency: "eur" })])!.currency).toBe("eur");
  });
});

