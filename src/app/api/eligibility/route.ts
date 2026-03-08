import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(req: Request) {
  const { lender_ids, securities } = await req.json();
  // securities: [{ isin, quantity, price }]

  const results = [];
  for (const lenderId of lender_ids) {
    const { rows: [lender] } = await pool.query(
      "SELECT id, name, default_ltv FROM lenders WHERE id=$1", [lenderId]
    );
    if (!lender) continue;

    const isins = securities.map((s: { isin: string }) => s.isin);
    const { rows: matched } = await pool.query(
      `SELECT isin, scheme_name, max_ltv FROM lender_securities WHERE lender_id=$1 AND isin=ANY($2) AND status='active'`,
      [lenderId, isins]
    );

    const matchedIsins = new Set(matched.map((r: { isin: string }) => r.isin));
    const rejectedIsins = isins.filter((i: string) => !matchedIsins.has(i));

    let eligibleAmount = 0;
    for (const sec of securities) {
      const match = matched.find((m: { isin: string; max_ltv: number }) => m.isin === sec.isin);
      if (match) {
        const ltv = parseFloat(match.max_ltv) || parseFloat(lender.default_ltv);
        eligibleAmount += (parseFloat(sec.quantity) * parseFloat(sec.price)) * (ltv / 100);
      }
    }

    results.push({
      lender_id: lenderId,
      lender_name: lender.name,
      eligible: matched.length > 0,
      eligible_amount: Math.round(eligibleAmount),
      approved_isins: matched.map((m: { isin: string }) => m.isin),
      rejected_isins: rejectedIsins,
      ltv_applied: parseFloat(lender.default_ltv),
    });
  }

  return NextResponse.json(results);
}
