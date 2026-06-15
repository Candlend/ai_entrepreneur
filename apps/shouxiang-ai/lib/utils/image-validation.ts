/**
 * 验证 base64 编码的图片
 */
export function validateBase64Image(image: string): {
  valid: boolean;
  error?: string;
} {
  // 1. 检查是否为 base64 格式
  if (!image || typeof image !== "string") {
    return { valid: false, error: "无效的图片数据" };
  }

  // 2. 检查 MIME 类型
  const base64Regex = /^data:image\/(jpeg|jpg|png|webp);base64,/;
  if (!base64Regex.test(image)) {
    return { valid: false, error: "仅支持 JPEG、PNG 和 WebP 格式" };
  }

  // 3. 检查图片大小（限制 5MB）
  try {
    const base64Data = image.split(",")[1];
    if (!base64Data) {
      return { valid: false, error: "无效的 base64 数据" };
    }

    const sizeInBytes = (base64Data.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    if (sizeInMB > 5) {
      return {
        valid: false,
        error: `图片大小超过限制（${sizeInMB.toFixed(1)}MB > 5MB）`,
      };
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, error: "图片数据解析失败" };
  }
}
