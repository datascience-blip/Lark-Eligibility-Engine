import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { name, default_ltv, min_ticket, max_ticket, security_override, status } = body;
  const { rows } = await pool.query(
    `UPDATE lenders SET name=$1, default_ltv=$2, min_ticket=$3, max_ticket=$4, security_override=$5, status=$6, updated_at=NOW()
     WHERE id=$7 RETURNING *`,
    [name, default_ltv, min_ticket, max_ticket, security_override, status, id]
  );
  return NextResponse.json(rows[0]);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await pool.query("DELETE FROM lenders WHERE id=$1", [id]);
  return NextResponse.json({ success: true });
}
