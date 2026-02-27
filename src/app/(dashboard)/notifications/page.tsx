"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCheck, AlertCircle, Bell, FolderKanban, FileCheck, CreditCard, Settings } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { Notification, PaginatedResponse } from "@/lib/data/types";

const typeLabels: Record<string, string> = {
  project: "プロジェクト", quality: "品質", billing: "請求", system: "システム",
};
const typeColors: Record<string, string> = {
  project: "bg-blue-100 text-blue-700", quality: "bg-green-100 text-green-700",
  billing: "bg-yellow-100 text-yellow-700", system: "bg-gray-100 text-gray-700",
};
const typeIcons: Record<string, typeof Bell> = {
  project: FolderKanban, quality: FileCheck, billing: CreditCard, system: Settings,
};

export default function NotificationsPage() {
  const [data, setData] = useState<(PaginatedResponse<Notification> & { meta: { unread_count: number } }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchNotifications = () => {
    setLoading(true);
    const params = new URLSearchParams({ page: "1", per_page: "20" });
    if (typeFilter !== "all") params.set("type", typeFilter);

    fetch(`/api/notifications?${params}`)
      .then((res) => { if (!res.ok) throw new Error("通知の取得に失敗しました"); return res.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  };

  useEffect(() => { fetchNotifications(); }, [typeFilter]);

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_all_read" }),
    });
    toast.success("全ての通知を既読にしました");
    fetchNotifications();
  };

  if (error) return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">通知・アクティビティ</h1>
          <p className="text-muted-foreground">
            {data ? `${data.meta.unread_count}件の未読通知` : "通知一覧"}
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="通知種別" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全ての通知</SelectItem>
              {Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={markAllRead}>
            <CheckCheck className="mr-2 h-4 w-4" />
            全て既読にする
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>通知一覧</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p>通知はありません</p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-1">
                {data?.data.map((notif) => {
                  const Icon = typeIcons[notif.type] || Bell;
                  return (
                    <div key={notif.id}>
                      <div className={`flex gap-4 rounded-lg p-4 ${!notif.isRead ? "bg-muted/50" : ""}`}>
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-muted">
                            <Icon className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm ${!notif.isRead ? "font-bold" : "font-medium"}`}>{notif.title}</p>
                            <Badge variant="secondary" className={`text-[10px] ${typeColors[notif.type]}`}>
                              {typeLabels[notif.type]}
                            </Badge>
                            {!notif.isRead && <Badge variant="destructive" className="text-[10px] h-4 px-1">未読</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-xs text-muted-foreground">
                              {new Date(notif.createdAt).toLocaleDateString("ja-JP", {
                                month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
                              })}
                            </span>
                            {notif.linkTo && (
                              <Link href={notif.linkTo} className="text-xs text-primary hover:underline">
                                詳細を表示
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                      <Separator />
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
