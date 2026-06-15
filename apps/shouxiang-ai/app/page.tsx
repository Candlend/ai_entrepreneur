import Link from "next/link";
import { Camera, History, Activity, User } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-primary">瘦享AI</h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI驱动的智能减肥助手
          </p>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto p-4 pb-20 space-y-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>今日摄入</CardTitle>
            <CardDescription>还未记录今日饮食</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-4xl font-bold text-muted-foreground">0</p>
              <p className="text-sm text-muted-foreground mt-2">千卡</p>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Link href="/scan" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="flex flex-col items-center justify-center p-6 space-y-3">
                <div className="p-4 rounded-full bg-primary/10">
                  <Camera className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center">
                  <p className="font-semibold">食物识别</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    拍照识别食物
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Card className="opacity-50 cursor-not-allowed">
            <CardContent className="flex flex-col items-center justify-center p-6 space-y-3">
              <div className="p-4 rounded-full bg-gray-100">
                <History className="h-8 w-8 text-gray-400" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-400">历史记录</p>
                <p className="text-xs text-muted-foreground mt-1">即将推出</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-50 cursor-not-allowed">
            <CardContent className="flex flex-col items-center justify-center p-6 space-y-3">
              <div className="p-4 rounded-full bg-gray-100">
                <Activity className="h-8 w-8 text-gray-400" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-400">体脂分析</p>
                <p className="text-xs text-muted-foreground mt-1">即将推出</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-50 cursor-not-allowed">
            <CardContent className="flex flex-col items-center justify-center p-6 space-y-3">
              <div className="p-4 rounded-full bg-gray-100">
                <User className="h-8 w-8 text-gray-400" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-400">个人资料</p>
                <p className="text-xs text-muted-foreground mt-1">即将推出</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
          <p className="text-sm text-blue-900 font-medium">⚠️ MVP 开发阶段</p>
          <p className="text-xs text-blue-700 mt-1">
            当前版本仅包含食物识别功能，其他功能正在开发中
          </p>
        </div>
      </main>
    </div>
  );
}
