import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  const { rows } = await pool.query(
    "SELECT id, lender_key, name, default_ltv, min_ticket, max_ticket, security_override, status FROM lenders ORDER BY created_at"
  );
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { name, default_ltv, min_ticket, max_ticket, security_override, status } = body;
  const lender_key = name.toUpperCase().replace(/\s+/g, "_").slice(0, 50) + "_" + Date.now().toString().slice(-4);
  const { rows } = await pool.query(
    `INSERT INTO lenders (lender_key, name, default_ltv, min_ticket, max_ticket, security_override, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [lender_key, name, default_ltv, min_ticket, max_ticket, security_override, status]
  );
  return NextResponse.json(rows[0], { status: 201 });
}
