"""
Coze 插件 2 · icon_search
========================================
功能：按关键词从 Iconify 搜索图标（20 万+ 开源图标，含 Material、FontAwesome、Tabler、Heroicons...），
      返回可直接引用的 SVG URL。
依赖：requests（Coze 云函数默认内置）
API：  https://api.iconify.design/search?query=xxx  —— 公开免费，无需 key

-------- Coze 插件配置区 --------
入参 Schema:
{
  "keyword": { "type": "string", "required": true },
  "style":   { "type": "string", "required": false, "description": "outline / solid / duotone，默认不限" },
  "limit":   { "type": "number", "required": false, "description": "默认 8，最大 32" }
}
出参 Schema:
{
  "icons": { "type": "array"   },
  "total": { "type": "number"  }
}
---------------------------------
"""

import requests
from typing import Dict, Any, List

IC_SEARCH_URL = "https://api.iconify.design/search"

# 风格到常用图标集的映射（偏好排序）
STYLE_PREFER: Dict[str, List[str]] = {
    "outline": ["tabler", "lucide", "heroicons", "ph", "mdi-light"],
    "solid":   ["mdi", "material-symbols", "fa6-solid", "ph-fill"],
    "duotone": ["ph-duotone", "fluent", "solar"],
}


def handler(args):
    params = args.input if hasattr(args, "input") else args.get("input", args)

    keyword = (params.get("keyword") or "").strip()
    style   = (params.get("style")   or "").strip().lower()
    limit   = max(1, min(int(params.get("limit") or 8), 32))

    if not keyword:
        return {"icons": [], "total": 0, "error": "keyword 不能为空"}

    # 风格过滤：通过 prefixes 限定图标集
    query: Dict[str, Any] = {"query": keyword, "limit": limit}
    if style in STYLE_PREFER:
        query["prefixes"] = ",".join(STYLE_PREFER[style])

    try:
        resp = requests.get(IC_SEARCH_URL, params=query, timeout=8)
        resp.raise_for_status()
        data = resp.json()
    except Exception as e:
        return {"icons": [], "total": 0, "error": f"Iconify API 请求失败: {e}"}

    icon_ids: List[str] = data.get("icons", [])[:limit]
    icons = []
    for full_id in icon_ids:
        # 格式：prefix:name, 如 mdi:home
        if ":" not in full_id:
            continue
        prefix, name = full_id.split(":", 1)
        icons.append({
            "name": full_id,
            "prefix": prefix,
            "icon": name,
            "svg_url":     f"https://api.iconify.design/{prefix}/{name}.svg",
            "svg_url_24":  f"https://api.iconify.design/{prefix}/{name}.svg?width=24&height=24",
            "preview_url": f"https://icon-sets.iconify.design/{prefix}/{name}/",
            "html_usage":  f'<img src="https://api.iconify.design/{prefix}/{name}.svg" width="24" />',
        })

    return {
        "icons": icons,
        "total": data.get("total", len(icons)),
        "query": keyword,
    }


if __name__ == "__main__":
    import json

    class _A:
        input = {"keyword": "search", "style": "outline", "limit": 5}

    print(json.dumps(handler(_A), ensure_ascii=False, indent=2))
