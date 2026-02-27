import { NextRequest, NextResponse } from "next/server";
import { notificationsCrud } from "@/lib/data/store";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const result = notificationsCrud.list({
    page: Number(sp.get("page")) || 1,
    per_page: Number(sp.get("per_page")) || 20,
    type: sp.get("type") || undefined,
    unread_only: sp.get("unread_only") === "true",
  });
  return NextResponse.json({
    ...result,
    meta: { ...result.meta, unread_count: notificationsCrud.unreadCount() },
  });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  if (body.action === "mark_all_read") {
    return NextResponse.json({ data: notificationsCrud.markAllRead() });
  }
  if (body.id) {
    const n = notificationsCrud.markRead(body.id);
    return NextResponse.json({ data: n });
  }
  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
