import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lenderId = searchParams.get("lender_id");
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const offset = (page - 1) * limit;

  if (!lenderId) return NextResponse.json({ error: "lender_id required" }, { status: 400 });

  const where = search
    ? `WHERE lender_id=$1 AND (isin ILIKE $2 OR scheme_name ILIKE $2)`
    : `WHERE lender_id=$1`;
  const params = search ? [lenderId, `%${search}%`] : [lenderId];

  const { rows } = await pool.query(
    `SELECT isin, scheme_name, asset_type, max_ltv, status FROM lender_securities ${where} ORDER BY scheme_name LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*) FROM lender_securities ${where}`, params
  );
  return NextResponse.json({ securities: rows, total: parseInt(countRows[0].count), page, limit });
}
