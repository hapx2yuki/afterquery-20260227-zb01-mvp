import { NextResponse } from "next/server";
import { projectsCrud } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json({ data: projectsCrud.stats() });
}
