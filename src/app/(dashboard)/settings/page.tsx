"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Plus, Copy, Eye, EyeOff } from "lucide-react";

const members = [
  { name: "松本 隆", email: "matsumoto.t@mufg.jp", role: "admin", status: "active" },
  { name: "田中 美優", email: "tanaka.m@mufg.jp", role: "manager", status: "active" },
  { name: "山田 健二", email: "yamada.k@mufg.jp", role: "viewer", status: "active" },
  { name: "佐々木 由香", email: "sasaki.y@mufg.jp", role: "viewer", status: "invited" },
];

const apiKeys = [
  { name: "本番環境キー", key: "tk_live_xxx...xxx", created: "2025-10-15", lastUsed: "2026-02-27" },
  { name: "開発環境キー", key: "tk_test_xxx...xxx", created: "2026-01-10", lastUsed: "2026-02-25" },
];

const roleLabels: Record<string, string> = { admin: "管理者", manager: "マネージャー", viewer: "閲覧者" };
const roleBadge: Record<string, string> = { admin: "bg-red-100 text-red-700", manager: "bg-blue-100 text-blue-700", viewer: "bg-gray-100 text-gray-700" };

export default function SettingsPage() {
  const [orgName, setOrgName] = useState("三菱UFJフィナンシャル・グループ");
  const [orgDesc, setOrgDesc] = useState("AI研究開発チーム。匠データを活用したLLMファインチューニングの品質向上を推進。");
  const [emailNotif, setEmailNotif] = useState(true);
  const [slackNotif, setSlackNotif] = useState(false);
  const [ipRestriction, setIpRestriction] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">組織設定</h1>
        <p className="text-muted-foreground">組織情報、メンバー管理、API Key管理、セキュリティ設定</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">組織情報</TabsTrigger>
          <TabsTrigger value="members">メンバー</TabsTrigger>
          <TabsTrigger value="apikeys">API Key</TabsTrigger>
          <TabsTrigger value="security">セキュリティ</TabsTrigger>
          <TabsTrigger value="notifications">通知設定</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader><CardTitle>組織プロフィール</CardTitle><CardDescription>組織の基本情報を管理します</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="orgName">組織名</Label>
                <Input id="orgName" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgDesc">説明</Label>
                <Textarea id="orgDesc" value={orgDesc} onChange={(e) => setOrgDesc(e.target.value)} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>業種</Label>
                <Input value="金融・銀行" disabled />
              </div>
              <div className="space-y-2">
                <Label>契約プラン</Label>
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">エンタープライズ</Badge>
              </div>
              <Button onClick={() => toast.success("組織情報を保存しました")}>保存</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>メンバー管理</CardTitle>
                  <CardDescription>{members.length}名のメンバー</CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button><Plus className="mr-2 h-4 w-4" />メンバー招待</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>メンバー招待</DialogTitle>
                      <DialogDescription>メールアドレスを入力してチームメンバーを招待します</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>メールアドレス</Label>
                        <Input placeholder="email@company.co.jp" />
                      </div>
                      <div className="space-y-2">
                        <Label>ロール</Label>
                        <Select defaultValue="viewer">
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">管理者</SelectItem>
                            <SelectItem value="manager">マネージャー</SelectItem>
                            <SelectItem value="viewer">閲覧者</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button className="w-full" onClick={() => toast.success("招待メールを送信しました")}>招待を送信</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名前</TableHead>
                    <TableHead>メールアドレス</TableHead>
                    <TableHead>ロール</TableHead>
                    <TableHead>ステータス</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((m) => (
                    <TableRow key={m.email}>
                      <TableCell className="font-medium">{m.name}</TableCell>
                      <TableCell>{m.email}</TableCell>
                      <TableCell><Badge variant="secondary" className={roleBadge[m.role]}>{roleLabels[m.role]}</Badge></TableCell>
                      <TableCell><Badge variant={m.status === "active" ? "default" : "outline"}>{m.status === "active" ? "有効" : "招待中"}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="apikeys">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>API Key管理</CardTitle>
                  <CardDescription>APIアクセスキーの管理</CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button><Plus className="mr-2 h-4 w-4" />新規キー生成</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>API Key生成</DialogTitle>
                      <DialogDescription>新しいAPIキーを生成します</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>キー名</Label>
                        <Input placeholder="例: ステージング環境キー" />
                      </div>
                      <Button className="w-full" onClick={() => toast.success("APIキーが生成されました")}>生成</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>キー名</TableHead>
                    <TableHead>キー</TableHead>
                    <TableHead>作成日</TableHead>
                    <TableHead>最終使用</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiKeys.map((k) => (
                    <TableRow key={k.name}>
                      <TableCell className="font-medium">{k.name}</TableCell>
                      <TableCell className="font-mono text-sm">{k.key}</TableCell>
                      <TableCell>{k.created}</TableCell>
                      <TableCell>{k.lastUsed}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => toast.success("キーをコピーしました")}><Copy className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader><CardTitle>セキュリティ設定</CardTitle><CardDescription>IP制限、ログ監査の設定</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>IP制限</Label>
                  <p className="text-sm text-muted-foreground">特定のIPアドレスからのみアクセスを許可</p>
                </div>
                <Switch checked={ipRestriction} onCheckedChange={setIpRestriction} />
              </div>
              {ipRestriction && (
                <div className="space-y-2">
                  <Label>許可するIPアドレス</Label>
                  <Textarea placeholder="1行に1つのIPアドレスまたはCIDRを入力" rows={3} />
                </div>
              )}
              <Separator />
              <Alert>
                <AlertDescription>
                  セキュリティログは過去90日間保持されます。詳細なアクセスログはAPI経由で取得可能です。
                </AlertDescription>
              </Alert>
              <Button onClick={() => toast.success("セキュリティ設定を保存しました")}>保存</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle>通知設定</CardTitle><CardDescription>通知チャネルの設定</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>メール通知</Label>
                  <p className="text-sm text-muted-foreground">プロジェクト更新、品質レポート、請求通知をメールで受信</p>
                </div>
                <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Slack通知</Label>
                  <p className="text-sm text-muted-foreground">Slackチャンネルに通知を送信</p>
                </div>
                <Switch checked={slackNotif} onCheckedChange={setSlackNotif} />
              </div>
              <Button onClick={() => toast.success("通知設定を保存しました")}>保存</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
