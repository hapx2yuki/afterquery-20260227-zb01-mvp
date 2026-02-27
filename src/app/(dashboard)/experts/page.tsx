"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { Search, Star, AlertCircle } from "lucide-react";
import type { Expert, PaginatedResponse } from "@/lib/data/types";

const domainLabels: Record<string, string> = {
  finance: "金融", cybersecurity: "サイバーセキュリティ",
  "software-engineering": "ソフトウェアエンジニアリング", manufacturing: "製造",
};
const availabilityLabels: Record<string, string> = {
  available: "対応可能", busy: "対応中", unavailable: "対応不可",
};
const availabilityColors: Record<string, string> = {
  available: "bg-green-100 text-green-700", busy: "bg-yellow-100 text-yellow-700", unavailable: "bg-red-100 text-red-700",
};

export default function ExpertsPage() {
  const [data, setData] = useState<PaginatedResponse<Expert> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("all");
  const [availFilter, setAvailFilter] = useState("all");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: "1", per_page: "20" });
    if (search) params.set("search", search);
    if (domainFilter !== "all") params.set("domain", domainFilter);
    if (availFilter !== "all") params.set("availability", availFilter);

    fetch(`/api/experts?${params}`)
      .then((res) => { if (!res.ok) throw new Error("エキスパートの取得に失敗しました"); return res.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [search, domainFilter, availFilter]);

  if (error) {
    return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">エキスパート一覧</h1>
        <p className="text-muted-foreground">利用可能なドメインエキスパートの検索・閲覧</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="エキスパートを検索..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={domainFilter} onValueChange={setDomainFilter}>
              <SelectTrigger className="w-[220px]"><SelectValue placeholder="ドメイン" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全てのドメイン</SelectItem>
                {Object.entries(domainLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={availFilter} onValueChange={setAvailFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="稼働状況" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全ての状態</SelectItem>
                {Object.entries(availabilityLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}><CardContent className="pt-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : data && data.data.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">条件に一致するエキスパートが見つかりません</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((expert) => (
            <Card key={expert.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="text-sm">{expert.avatarInitials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base">{expert.displayName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{expert.institution}</p>
                  </div>
                  <Badge variant="secondary" className={availabilityColors[expert.availabilityStatus]}>
                    {availabilityLabels[expert.availabilityStatus]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {expert.domainIds.map((d) => (
                    <Badge key={d} variant="outline" className="text-xs">{domainLabels[d]}</Badge>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1">
                  {expert.qualifications.slice(0, 3).map((q) => (
                    <Badge key={q} variant="secondary" className="text-xs">{q}</Badge>
                  ))}
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <Tooltip>
                    <TooltipTrigger className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{expert.ratingScore.toFixed(1)}</span>
                    </TooltipTrigger>
                    <TooltipContent>評価スコア（5.0満点）</TooltipContent>
                  </Tooltip>
                  <span className="text-muted-foreground">経験{expert.yearsExperience}年</span>
                  <span className="text-muted-foreground">{expert.projectCount}件のプロジェクト</span>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">プロフィール詳細</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-3">
                        <Avatar className="h-10 w-10"><AvatarFallback>{expert.avatarInitials}</AvatarFallback></Avatar>
                        {expert.displayName}
                      </DialogTitle>
                      <DialogDescription>{expert.institution} / 経験{expert.yearsExperience}年</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium mb-1">経歴</p>
                        <p className="text-sm text-muted-foreground">{expert.bio}</p>
                      </div>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium mb-2">保有資格</p>
                        <div className="flex flex-wrap gap-1">
                          {expert.qualifications.map((q) => <Badge key={q} variant="secondary">{q}</Badge>)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">専門ドメイン</p>
                        <div className="flex gap-1">
                          {expert.domainIds.map((d) => <Badge key={d} variant="outline">{domainLabels[d]}</Badge>)}
                        </div>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-2xl font-bold">{expert.ratingScore.toFixed(1)}</p>
                          <p className="text-xs text-muted-foreground">評価スコア</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{expert.projectCount}</p>
                          <p className="text-xs text-muted-foreground">プロジェクト</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{expert.yearsExperience}</p>
                          <p className="text-xs text-muted-foreground">年の経験</p>
                        </div>
                      </div>
                      {expert.availabilityStatus === "available" && (
                        <Button className="w-full">マッチングリクエスト</Button>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
