"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Search, Database, AlertCircle, HardDrive, FileText } from "lucide-react";
import type { Dataset, PaginatedResponse } from "@/lib/data/types";

const domainLabels: Record<string, string> = {
  finance: "金融", cybersecurity: "サイバーセキュリティ",
  "software-engineering": "ソフトウェアエンジニアリング", manufacturing: "製造",
};
const formatLabels: Record<string, string> = {
  "sft-pairs": "SFTペア", "rl-rubric": "RL環境", "benchmark-set": "ベンチマーク問題セット", "computer-use": "コンピュータユース軌跡",
};
const tierLabels: Record<string, string> = {
  standard: "スタンダード", premium: "プレミアム", "research-grade": "リサーチグレード",
};
const tierColors: Record<string, string> = {
  standard: "bg-gray-100 text-gray-700", premium: "bg-blue-100 text-blue-700", "research-grade": "bg-purple-100 text-purple-700",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export default function DatasetsPage() {
  const [data, setData] = useState<PaginatedResponse<Dataset> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: "1", per_page: "20" });
    if (search) params.set("search", search);
    if (domainFilter !== "all") params.set("domain", domainFilter);
    if (formatFilter !== "all") params.set("format", formatFilter);
    if (tierFilter !== "all") params.set("quality_tier", tierFilter);

    fetch(`/api/datasets?${params}`)
      .then((res) => { if (!res.ok) throw new Error("データセットの取得に失敗しました"); return res.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [search, domainFilter, formatFilter, tierFilter]);

  if (error) return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">データセットカタログ</h1>
        <p className="text-muted-foreground">利用可能なカタログデータセットの一覧・詳細</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="データセットを検索..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={domainFilter} onValueChange={setDomainFilter}>
              <SelectTrigger className="w-[220px]"><SelectValue placeholder="ドメイン" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全てのドメイン</SelectItem>
                {Object.entries(domainLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={formatFilter} onValueChange={setFormatFilter}>
              <SelectTrigger className="w-[220px]"><SelectValue placeholder="データ形式" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全ての形式</SelectItem>
                {Object.entries(formatLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="品質ティア" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全てのティア</SelectItem>
                {Object.entries(tierLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <Card key={i}><CardContent className="pt-6"><Skeleton className="h-48 w-full" /></CardContent></Card>)}
        </div>
      ) : data && data.data.length === 0 ? (
        <div className="py-12 text-center"><p className="text-muted-foreground">条件に一致するデータセットが見つかりません</p></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((dataset) => (
            <Card key={dataset.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base leading-tight">{dataset.name}</CardTitle>
                  <Badge variant="secondary" className={tierColors[dataset.qualityTierId]}>{tierLabels[dataset.qualityTierId]}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline">{domainLabels[dataset.domainId]}</Badge>
                  <Badge variant="outline">{formatLabels[dataset.dataFormat]}</Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{dataset.description}</p>
                <Separator />
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <Tooltip>
                    <TooltipTrigger>
                      <div>
                        <FileText className="h-4 w-4 mx-auto text-muted-foreground" />
                        <p className="font-medium mt-1">{dataset.recordCount}</p>
                        <p className="text-[10px] text-muted-foreground">レコード</p>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>データレコード数</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <div>
                        <HardDrive className="h-4 w-4 mx-auto text-muted-foreground" />
                        <p className="font-medium mt-1">{formatBytes(dataset.sizeBytes)}</p>
                        <p className="text-[10px] text-muted-foreground">サイズ</p>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>データサイズ</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <div>
                        <Database className="h-4 w-4 mx-auto text-muted-foreground" />
                        <p className="font-medium mt-1">{dataset.qualityScore}</p>
                        <p className="text-[10px] text-muted-foreground">品質</p>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>品質スコア（100点満点）</TooltipContent>
                  </Tooltip>
                </div>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="w-full">詳細を表示</Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>{dataset.name}</SheetTitle>
                      <SheetDescription>{dataset.description}</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4 mt-6">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><span className="text-muted-foreground">ドメイン</span><p className="font-medium">{domainLabels[dataset.domainId]}</p></div>
                        <div><span className="text-muted-foreground">データ形式</span><p className="font-medium">{formatLabels[dataset.dataFormat]}</p></div>
                        <div><span className="text-muted-foreground">レコード数</span><p className="font-medium">{dataset.recordCount.toLocaleString()}</p></div>
                        <div><span className="text-muted-foreground">サイズ</span><p className="font-medium">{formatBytes(dataset.sizeBytes)}</p></div>
                        <div><span className="text-muted-foreground">品質スコア</span><p className="font-medium">{dataset.qualityScore}/100</p></div>
                        <div><span className="text-muted-foreground">品質ティア</span><p className="font-medium">{tierLabels[dataset.qualityTierId]}</p></div>
                        <div><span className="text-muted-foreground">バージョン</span><p className="font-medium">{dataset.version}</p></div>
                        <div><span className="text-muted-foreground">公開日</span><p className="font-medium">{new Date(dataset.publishedAt).toLocaleDateString("ja-JP")}</p></div>
                      </div>
                      <Separator />
                      <Button className="w-full">サブスクリプションに追加</Button>
                      <Button variant="outline" className="w-full">サンプルデータを閲覧</Button>
                    </div>
                  </SheetContent>
                </Sheet>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
