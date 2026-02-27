"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { Download, AlertCircle } from "lucide-react";
import type { Contract, PaginatedResponse } from "@/lib/data/types";

const statusLabels: Record<string, string> = {
  active: "有効", pending: "保留中", expired: "期限切れ", cancelled: "キャンセル済み",
};
const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-700", pending: "bg-yellow-100 text-yellow-700",
  expired: "bg-red-100 text-red-700", cancelled: "bg-gray-100 text-gray-700",
};

const planLabels: Record<string, string> = {
  starter: "スターター", professional: "プロフェッショナル", enterprise: "エンタープライズ",
};

const usageData = [
  { month: "2025-09", amount: 4200000 },
  { month: "2025-10", amount: 4500000 },
  { month: "2025-11", amount: 4800000 },
  { month: "2025-12", amount: 5100000 },
  { month: "2026-01", amount: 5300000 },
  { month: "2026-02", amount: 5000000 },
];

const invoices = [
  { id: "INV-2026-02", period: "2026年2月", amount: 5000000, status: "unpaid", dueDate: "2026-03-31" },
  { id: "INV-2026-01", period: "2026年1月", amount: 5300000, status: "paid", dueDate: "2026-02-28" },
  { id: "INV-2025-12", period: "2025年12月", amount: 5100000, status: "paid", dueDate: "2026-01-31" },
  { id: "INV-2025-11", period: "2025年11月", amount: 4800000, status: "paid", dueDate: "2025-12-31" },
  { id: "INV-2025-10", period: "2025年10月", amount: 4500000, status: "paid", dueDate: "2025-11-30" },
];

export default function BillingPage() {
  const [contracts, setContracts] = useState<PaginatedResponse<Contract> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/contracts?per_page=10")
      .then((res) => { if (!res.ok) throw new Error("契約情報の取得に失敗しました"); return res.json(); })
      .then((json) => { setContracts(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (error) return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">請求・契約管理</h1>
        <p className="text-muted-foreground">契約内容、請求履歴、利用量の管理</p>
      </div>

      {/* Current Contract */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>現在の契約</CardTitle>
            <CardDescription>三菱UFJフィナンシャル・グループ</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? <Skeleton className="h-32 w-full" /> : (
              <>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-muted-foreground">プラン</span><p className="font-medium">エンタープライズ</p></div>
                  <div><span className="text-muted-foreground">年間契約額</span><p className="font-medium">60,000,000円</p></div>
                  <div><span className="text-muted-foreground">契約期間</span><p className="font-medium">2025/07/01 - 2026/06/30</p></div>
                  <div>
                    <span className="text-muted-foreground">ステータス</span>
                    <div><Badge variant="secondary" className="bg-green-100 text-green-700 mt-1">有効</Badge></div>
                  </div>
                  <div><span className="text-muted-foreground">請求サイクル</span><p className="font-medium">年次</p></div>
                  <div><span className="text-muted-foreground">自動更新</span><p className="font-medium">有効</p></div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>月次利用量推移</CardTitle>
            <CardDescription>過去6ヶ月間の利用金額</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usageData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                  <Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoices */}
      <Card>
        <CardHeader>
          <CardTitle>請求書一覧</CardTitle>
          <CardDescription>月次の請求書と支払い状況</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>請求書ID</TableHead>
                <TableHead>請求期間</TableHead>
                <TableHead className="text-right">金額</TableHead>
                <TableHead>支払期限</TableHead>
                <TableHead>ステータス</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono text-sm">{inv.id}</TableCell>
                  <TableCell>{inv.period}</TableCell>
                  <TableCell className="text-right font-medium">{inv.amount.toLocaleString("ja-JP")}円</TableCell>
                  <TableCell>{inv.dueDate}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={inv.status === "paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                      {inv.status === "paid" ? "支払済" : "未払い"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
                      </TooltipTrigger>
                      <TooltipContent>請求書をダウンロード</TooltipContent>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* All Contracts */}
      {contracts && (
        <Card>
          <CardHeader>
            <CardTitle>全契約一覧</CardTitle>
            <CardDescription>{contracts.meta.total}件の契約</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>契約ID</TableHead>
                  <TableHead>組織</TableHead>
                  <TableHead>プラン</TableHead>
                  <TableHead className="text-right">年間契約額</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead>契約期間</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contracts.data.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-sm">{c.id}</TableCell>
                    <TableCell className="font-medium">{c.clientOrgName}</TableCell>
                    <TableCell>{planLabels[c.planId]}</TableCell>
                    <TableCell className="text-right">{c.acvJpy.toLocaleString("ja-JP")}円</TableCell>
                    <TableCell><Badge variant="secondary" className={statusColors[c.status]}>{statusLabels[c.status]}</Badge></TableCell>
                    <TableCell className="text-sm">{c.startDate} ~ {c.endDate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
