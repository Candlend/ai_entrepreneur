import { NextRequest, NextResponse } from "next/server";
import { getClaudeClient } from "@/lib/ai/claude";
import { validateBase64Image } from "@/lib/utils/image-validation";
import type { APIError } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * POST /api/food/recognize
 * 食物识别 API
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { image } = body;

    if (!image) {
      return NextResponse.json<APIError>(
        {
          error: "MISSING_IMAGE",
          message: "缺少图片数据",
        },
        { status: 400 },
      );
    }

    // 验证图片格式和大小
    const validation = validateBase64Image(image);
    if (!validation.valid) {
      return NextResponse.json<APIError>(
        {
          error: "INVALID_IMAGE",
          message: validation.error!,
        },
        { status: 400 },
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json<APIError>(
        {
          error: "API_KEY_MISSING",
          message: "服务配置错误，请联系管理员",
        },
        { status: 500 },
      );
    }

    const claudeClient = getClaudeClient();

    const result = await claudeClient.recognizeFood(image);

    const tokenUsage = claudeClient.getTokenUsage();
    console.info("Food recognition completed:", {
      itemsFound: result.foodItems.length,
      totalCalories: result.totalCalories,
      tokenUsage,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Food recognition API error:", error);

    if (error.message?.includes("Claude API Error")) {
      return NextResponse.json<APIError>(
        {
          error: "AI_SERVICE_ERROR",
          message: "AI 服务暂时不可用，请稍后重试",
          details: error.message,
        },
        { status: 503 },
      );
    }

    return NextResponse.json<APIError>(
      {
        error: "INTERNAL_ERROR",
        message: "服务器内部错误",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
