"""
Coze 插件 1 · color_palette_generator
========================================
功能：按主题关键词 + 可选色相，生成一套完整的 UI 配色方案（含主色/辅色/背景/语义色），
      并校验主色与背景是否满足 WCAG AA 对比度要求。
依赖：无（纯算法，Python 3.9+ 原生 colorsys）
平台：Coze 云函数 (Python Runtime)

-------- Coze 插件配置区 --------
入参 Schema:
{
  "theme":    { "type": "string", "required": true,  "description": "主题关键词" },
  "base_hue": { "type": "number", "required": false, "description": "0-360 色相" },
  "count":    { "type": "number", "required": false, "description": "色卡数 5-9，默认7" }
}
出参 Schema:
{
  "palette":       { "type": "array"   },
  "contrast_pass": { "type": "boolean" },
  "theme_note":    { "type": "string"  }
}
---------------------------------
"""

import colorsys
from typing import Dict, List, Any

# 主题预设：色相 + 调色思路
THEME_PRESETS: Dict[str, Dict[str, Any]] = {
    "medical_warm": {"hue": 187, "saturation": 0.37, "note": "低饱和蓝绿，专业不冰冷，适合医疗/健康"},
    "medical_cool": {"hue": 205, "saturation": 0.55, "note": "标准医疗蓝，强信任感"},
    "tech_cool":    {"hue": 220, "saturation": 0.65, "note": "科技蓝紫，适合 SaaS/工具类"},
    "nature":       {"hue": 140, "saturation": 0.40, "note": "森林绿，自然有机感"},
    "luxury":       {"hue": 35,  "saturation": 0.30, "note": "低饱和金棕，高级克制"},
    "kids":         {"hue": 45,  "saturation": 0.85, "note": "高饱和暖黄，活泼友好"},
    "minimal":      {"hue": 0,   "saturation": 0.00, "note": "黑白灰 + 一抹强调色"},
    "warm_food":    {"hue": 18,  "saturation": 0.70, "note": "橙红食欲色"},
    "fitness":      {"hue": 10,  "saturation": 0.75, "note": "热血红，运动向"},
    "meditation":   {"hue": 260, "saturation": 0.25, "note": "低饱和紫，冥想放松"},
}


def hsl_to_hex(h: float, s: float, l: float) -> str:
    """HSL(0-360, 0-1, 0-1) → #RRGGBB"""
    r, g, b = colorsys.hls_to_rgb(h / 360.0, l, s)
    return "#{:02X}{:02X}{:02X}".format(int(r * 255), int(g * 255), int(b * 255))


def relative_luminance(hex_color: str) -> float:
    """WCAG 相对亮度"""
    r, g, b = (int(hex_color[i:i + 2], 16) / 255.0 for i in (1, 3, 5))

    def adj(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

    return 0.2126 * adj(r) + 0.7152 * adj(g) + 0.0722 * adj(b)


def contrast_ratio(c1: str, c2: str) -> float:
    l1, l2 = relative_luminance(c1), relative_luminance(c2)
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)


def build_palette(hue: float, saturation: float, count: int) -> List[Dict[str, str]]:
    """基于单个色相派生完整色板"""
    primary  = hsl_to_hex(hue, saturation,        0.47)
    light    = hsl_to_hex(hue, max(saturation - 0.15, 0.1), 0.78)
    bg       = hsl_to_hex(hue, 0.20,              0.97)
    text     = hsl_to_hex(hue, 0.50,              0.20)
    text_sub = hsl_to_hex(hue, 0.15,              0.45)
    success  = hsl_to_hex(145, 0.45, 0.50)
    warning  = hsl_to_hex(42,  0.75, 0.60)
    danger   = hsl_to_hex(8,   0.70, 0.58)

    full = [
        {"role": "primary",   "hex": primary,  "usage": "主按钮、强调、品牌色"},
        {"role": "secondary", "hex": light,    "usage": "次级背景、标签、卡片 hover"},
        {"role": "background","hex": bg,       "usage": "整体页面底色"},
        {"role": "text",      "hex": text,     "usage": "标题、正文"},
        {"role": "text_sub",  "hex": text_sub, "usage": "次要文字、占位符"},
        {"role": "success",   "hex": success,  "usage": "成功、正常、通过"},
        {"role": "warning",   "hex": warning,  "usage": "警告、轻度异常"},
        {"role": "danger",    "hex": danger,   "usage": "错误、需就医、删除"},
        {"role": "info",      "hex": hsl_to_hex(210, 0.50, 0.55), "usage": "提示、链接"},
    ]
    for p in full:
        r, g, b = (int(p["hex"][i:i + 2], 16) / 255.0 for i in (1, 3, 5))
        h, l, s = colorsys.rgb_to_hls(r, g, b)
        p["hsl"] = f"{int(h * 360)},{int(s * 100)}%,{int(l * 100)}%"
    return full[:max(5, min(count, 9))]


# ---------- Coze 入口 ----------
def handler(args):
    """
    Coze 标准入口。args.input 为字典。
    本地测试也可 handler({"input": {...}})
    """
    params = args.input if hasattr(args, "input") else args.get("input", args)

    theme    = params.get("theme", "minimal")
    base_hue = params.get("base_hue")
    count    = int(params.get("count") or 7)

    preset = THEME_PRESETS.get(theme, THEME_PRESETS["minimal"])
    hue = float(base_hue) if base_hue is not None else preset["hue"]
    saturation = preset["saturation"]

    palette = build_palette(hue, saturation, count)
    primary_hex = palette[0]["hex"]
    bg_hex      = next((p["hex"] for p in palette if p["role"] == "background"), "#FFFFFF")

    ratio = contrast_ratio(primary_hex, bg_hex)
    contrast_pass = ratio >= 4.5  # WCAG AA 正文标准

    return {
        "palette": palette,
        "contrast_pass": contrast_pass,
        "contrast_ratio": round(ratio, 2),
        "theme_note": preset["note"],
    }


# ---------- 本地自测 ----------
if __name__ == "__main__":
    import json

    class _A:
        input = {"theme": "medical_warm", "count": 7}

    print(json.dumps(handler(_A), ensure_ascii=False, indent=2))
