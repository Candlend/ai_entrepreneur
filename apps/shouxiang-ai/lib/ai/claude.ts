import Anthropic from "@anthropic-ai/sdk";
import type {
  FoodRecognitionResult,
  BodyFatAnalysisParams,
  BodyFatAnalysisResult,
} from "@/types";
import {
  FOOD_RECOGNITION_SYSTEM_PROMPT,
  FOOD_RECOGNITION_USER_PROMPT,
  BODYFAT_ANALYSIS_SYSTEM_PROMPT,
  createBodyFatAnalysisPrompt,
} from "./prompts";

/**
 * Claude API 客户端配置
 */
const DEFAULT_MODEL = "claude-3-5-sonnet-20241022";
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

export class ClaudeClient {
  private client: Anthropic;
  private tokenUsage: { input: number; output: number } = {
    input: 0,
    output: 0,
  };

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY environment variable is required");
    }
    this.client = new Anthropic({
      apiKey,
    });
  }

  /**
   * 食物识别
   */
  async recognizeFood(imageBase64: string): Promise<FoodRecognitionResult> {
    try {
      const response = await this.callClaudeWithRetry({
        model: DEFAULT_MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: imageBase64,
                },
              },
              {
                type: "text",
                text: FOOD_RECOGNITION_USER_PROMPT,
              },
            ],
          },
        ],
        system: FOOD_RECOGNITION_SYSTEM_PROMPT,
      });

      this.trackTokenUsage(response.usage);

      const content = response.content[0];
      if (content.type !== "text") {
        throw new Error("Unexpected response type");
      }

      const result = this.parseJSONResponse(content.text);

      const totalCalories = result.foodItems.reduce(
        (sum: number, item: any) => sum + item.calories,
        0,
      );
      const totalProtein = result.foodItems.reduce(
        (sum: number, item: any) => sum + item.protein,
        0,
      );
      const totalCarbs = result.foodItems.reduce(
        (sum: number, item: any) => sum + item.carbs,
        0,
      );
      const totalFat = result.foodItems.reduce(
        (sum: number, item: any) => sum + item.fat,
        0,
      );

      return {
        foodItems: result.foodItems.map((item: any) => ({
          ...item,
          id: crypto.randomUUID(),
        })),
        totalCalories,
        macros: {
          protein: totalProtein,
          carbs: totalCarbs,
          fat: totalFat,
        },
        warnings: result.warnings,
      };
    } catch (error) {
      console.error("Food recognition error:", error);
      throw this.handleError(error);
    }
  }

  /**
   * 体脂率分析
   */
  async analyzeBodyFat(
    params: BodyFatAnalysisParams,
  ): Promise<BodyFatAnalysisResult> {
    try {
      const response = await this.callClaudeWithRetry({
        model: DEFAULT_MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: params.image,
                },
              },
              {
                type: "text",
                text: createBodyFatAnalysisPrompt({
                  gender: params.gender,
                  age: params.age,
                  height: params.height,
                  weight: params.weight,
                }),
              },
            ],
          },
        ],
        system: BODYFAT_ANALYSIS_SYSTEM_PROMPT,
      });

      this.trackTokenUsage(response.usage);

      const content = response.content[0];
      if (content.type !== "text") {
        throw new Error("Unexpected response type");
      }

      const result = this.parseJSONResponse(content.text);

      return {
        bodyFatPercentage: result.bodyFatPercentage,
        confidence: result.confidence,
        disclaimer: result.disclaimer,
        recommendations: result.recommendations,
      };
    } catch (error) {
      console.error("Body fat analysis error:", error);
      throw this.handleError(error);
    }
  }

  /**
   * 带重试的 Claude API 调用
   */
  private async callClaudeWithRetry(
    params: Anthropic.MessageCreateParams,
    retries = MAX_RETRIES,
  ): Promise<Anthropic.Message> {
    try {
      const response = await this.client.messages.create(params);
      if ("id" in response && "content" in response) {
        return response as Anthropic.Message;
      }
      throw new Error("Unexpected response format");
    } catch (error: any) {
      if (retries > 0 && this.isRetryableError(error)) {
        console.warn(`Retrying Claude API call. Retries left: ${retries - 1}`);
        await this.delay(RETRY_DELAY);
        return this.callClaudeWithRetry(params, retries - 1);
      }
      throw error;
    }
  }

  /**
   * 判断是否可重试的错误
   */
  private isRetryableError(error: any): boolean {
    const retryableStatuses = [429, 500, 502, 503, 504];
    return retryableStatuses.includes(error?.status);
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * 解析 JSON 响应
   */
  private parseJSONResponse(text: string): any {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("JSON parse error:", text);
      throw new Error("Invalid JSON response");
    }
  }

  /**
   * 记录 token 使用
   */
  private trackTokenUsage(usage: {
    input_tokens: number;
    output_tokens: number;
  }): void {
    this.tokenUsage.input += usage.input_tokens;
    this.tokenUsage.output += usage.output_tokens;

    console.info("Token usage:", {
      currentCall: usage,
      total: this.tokenUsage,
      estimatedCost: this.estimateCost(),
    });
  }

  /**
   * 估算成本（基于 Claude 3.5 Sonnet 定价）
   * Input: $3 per million tokens
   * Output: $15 per million tokens
   */
  private estimateCost(): string {
    const inputCost = (this.tokenUsage.input / 1_000_000) * 3;
    const outputCost = (this.tokenUsage.output / 1_000_000) * 15;
    const totalCost = inputCost + outputCost;
    return `$${totalCost.toFixed(4)}`;
  }

  /**
   * 处理错误
   */
  private handleError(error: any): Error {
    if (error instanceof Anthropic.APIError) {
      return new Error(`Claude API Error: ${error.message}`);
    }
    return error instanceof Error ? error : new Error("Unknown error occurred");
  }

  /**
   * 获取 token 使用统计
   */
  getTokenUsage() {
    return {
      ...this.tokenUsage,
      estimatedCost: this.estimateCost(),
    };
  }

  /**
   * 重置 token 使用统计
   */
  resetTokenUsage(): void {
    this.tokenUsage = { input: 0, output: 0 };
  }
}

/**
 * 单例实例（服务端使用）
 */
let claudeClientInstance: ClaudeClient | null = null;

export function getClaudeClient(): ClaudeClient {
  if (!claudeClientInstance) {
    claudeClientInstance = new ClaudeClient();
  }
  return claudeClientInstance;
}
