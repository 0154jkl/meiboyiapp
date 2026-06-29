"""
Coze 插件 5 · font_pairing
========================================
功能：按情绪/行业关键词推荐中英文字体搭配（标题+正文），返回 Google Fonts / 思源字体的引用链接。
依赖：无（预置知识库）

-------- Coze 插件配置区 --------
入参 Schema:
{
  "mood":        { "type": "string",  "required": true,
                   "description": "serious / warm / playful / luxury / tech / medical / editorial" },
  "has_chinese": { "type": "boolean", "required": false, "description": "是否需要中文字体，默认 true" }
}
出参 Schema:
{
  "heading":       { "type": "object" },
  "body":          { "type": "object" },
  "reason":        { "type": "string" },
  "css_import":    { "type": "string" }
}
---------------------------------
"""

from typing import Dict, Any

PAIRINGS: Dict[str, Dict[str, Any]] = {
    "serious": {
        "heading": {"cn": "思源宋体 Bold", "en": "Playfair Display", "weight": 700,
                    "source_url": "https://fonts.google.com/specimen/Playfair+Display"},
        "body":    {"cn": "思源黑体 Regular", "en": "Inter", "weight": 400,
                    "source_url": "https://fonts.google.com/specimen/Inter"},
        "reason":  "宋体标题带来正式与权威感，黑体正文保证大段文字易读，适合新闻/政务/金融。",
    },
    "warm": {
        "heading": {"cn": "阿里巴巴普惠体 Bold", "en": "Poppins", "weight": 600,
                    "source_url": "https://fonts.google.com/specimen/Poppins"},
        "body":    {"cn": "阿里巴巴普惠体 Regular", "en": "Nunito", "weight": 400,
                    "source_url": "https://fonts.google.com/specimen/Nunito"},
        "reason":  "圆润几何黑体营造亲和感，适合生活方式、母婴、社区类产品。",
    },
    "playful": {
        "heading": {"cn": "站酷快乐体", "en": "Fredoka", "weight": 600,
                    "source_url": "https://fonts.google.com/specimen/Fredoka"},
        "body":    {"cn": "思源黑体 Medium", "en": "Quicksand", "weight": 500,
                    "source_url": "https://fonts.google.com/specimen/Quicksand"},
        "reason":  "高圆度字形自带笑意，适合儿童、教育、娱乐、快消。",
    },
    "luxury": {
        "heading": {"cn": "思源宋体 Heavy", "en": "Cormorant Garamond", "weight": 600,
                    "source_url": "https://fonts.google.com/specimen/Cormorant+Garamond"},
        "body":    {"cn": "思源宋体 Regular", "en": "Lora", "weight": 400,
                    "source_url": "https://fonts.google.com/specimen/Lora"},
        "reason":  "细笔画衬线+低饱和配色，营造精致克制感，适合高端美妆、珠宝、酒店。",
    },
    "tech": {
        "heading": {"cn": "OPPO Sans Heavy", "en": "Space Grotesk", "weight": 700,
                    "source_url": "https://fonts.google.com/specimen/Space+Grotesk"},
        "body":    {"cn": "思源黑体 Regular", "en": "JetBrains Mono / Inter", "weight": 400,
                    "source_url": "https://fonts.google.com/specimen/Inter"},
        "reason":  "几何感无衬线+等宽点缀，适合 SaaS、开发者工具、AI 产品。",
    },
    "medical": {
        "heading": {"cn": "思源黑体 Bold", "en": "IBM Plex Sans", "weight": 600,
                    "source_url": "https://fonts.google.com/specimen/IBM+Plex+Sans"},
        "body":    {"cn": "思源黑体 Regular", "en": "IBM Plex Sans", "weight": 400,
                    "source_url": "https://fonts.google.com/specimen/IBM+Plex+Sans"},
        "reason":  "IBM Plex 的字形在数字与字母上辨识度极高，中文配思源黑体保持一致的中性专业感，"
                   "非常适合医疗、健康、检测报告类产品（不容易误读数据）。",
    },
    "editorial": {
        "heading": {"cn": "思源宋体 Bold", "en": "Merriweather", "weight": 700,
                    "source_url": "https://fonts.google.com/specimen/Merriweather"},
        "body":    {"cn": "思源宋体 Regular", "en": "Source Serif Pro", "weight": 400,
                    "source_url": "https://fonts.google.com/specimen/Source+Serif+Pro"},
        "reason":  "衬线+衬线，长文阅读体验最佳，适合博客、专栏、电子书。",
    },
}


def _build_css_import(pair: Dict[str, Any], has_chinese: bool) -> str:
    """生成可直接粘贴 CSS 的 @import 语句"""
    heading_en = pair["heading"]["en"].split(" /")[0].replace(" ", "+")
    body_en    = pair["body"]["en"].split(" /")[0].replace(" ", "+")
    en_import = (
        f"@import url('https://fonts.googleapis.com/css2?"
        f"family={heading_en}:wght@{pair['heading']['weight']}&"
        f"family={body_en}:wght@{pair['body']['weight']}&display=swap');"
    )
    if not has_chinese:
        return en_import

    cn_import = (
        "@import url('https://fonts.googleapis.com/css2?"
        "family=Noto+Sans+SC:wght@400;500;700&"
        "family=Noto+Serif+SC:wght@400;700&display=swap');"
    )
    return en_import + "\n" + cn_import


def handler(args):
    params = args.input if hasattr(args, "input") else args.get("input", args)

    mood = (params.get("mood") or "").lower().strip()
    has_chinese = params.get("has_chinese")
    has_chinese = True if has_chinese is None else bool(has_chinese)

    if mood not in PAIRINGS:
        return {
            "heading": None, "body": None,
            "reason": f"不支持的 mood '{mood}'。可选：{list(PAIRINGS.keys())}",
            "css_import": "",
        }

    pair = PAIRINGS[mood]
    result = {
        "heading":    pair["heading"] if has_chinese else {k: v for k, v in pair["heading"].items() if k != "cn"},
        "body":       pair["body"]    if has_chinese else {k: v for k, v in pair["body"].items()    if k != "cn"},
        "reason":     pair["reason"],
        "css_import": _build_css_import(pair, has_chinese),
        "usage_hint": (
            f"标题用 {pair['heading']['en']} 字重 {pair['heading']['weight']}，"
            f"正文用 {pair['body']['en']} 字重 {pair['body']['weight']}；"
            "行距正文建议 1.6，标题 1.2；中英文混排时在 CSS font-family 中英文字体写在前面可让浏览器优先使用英文字体渲染数字/字母。"
        ),
    }
    return result


if __name__ == "__main__":
    import json

    class _A:
        input = {"mood": "medical", "has_chinese": True}

    print(json.dumps(handler(_A), ensure_ascii=False, indent=2))
