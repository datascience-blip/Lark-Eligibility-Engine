import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  const { rows } = await pool.query(
    `SELECT uh.id, uh.filename, uh.uploaded_by, uh.success_count, uh.error_count, uh.version, uh.status, uh.created_at,
            l.name as lender_name
     FROM upload_history uh
     JOIN lenders l ON l.id = uh.lender_id
     ORDER BY uh.created_at DESC LIMIT 100`
  );
  return NextResponse.json(rows);
}
