"""
Coze 插件 3 · ui_component_generator
========================================
功能：按组件类型生成可直接复制运行的 HTML+Tailwind 组件代码。
      支持传入主色 + 风格（minimal / glassmorphism / material），生成定制化代码。
依赖：无（模板拼装）

-------- Coze 插件配置区 --------
入参 Schema:
{
  "component":     { "type": "string", "required": true,
                     "description": "button / card / navbar / tabbar / login_form / report_card / list_item / empty_state" },
  "framework":     { "type": "string", "required": false, "description": "html_tailwind(默认) / react_tailwind" },
  "primary_color": { "type": "string", "required": false, "description": "如 #4A90A4" },
  "style":         { "type": "string", "required": false, "description": "minimal / glass / material / neumorphism" }
}
出参 Schema:
{
  "code":          { "type": "string" },
  "preview_notes": { "type": "string" },
  "dependencies":  { "type": "array"  }
}
---------------------------------
"""

from typing import Dict, Any


def _style_class(style: str) -> str:
    mapping = {
        "minimal":      "rounded-xl shadow-sm",
        "glass":        "rounded-2xl backdrop-blur-xl bg-white/40 border border-white/60 shadow-lg",
        "material":     "rounded-lg shadow-md",
        "neumorphism":  "rounded-2xl shadow-[8px_8px_16px_#d1d9e6,-8px_-8px_16px_#ffffff]",
    }
    return mapping.get(style, mapping["minimal"])


def gen_button(primary: str, style: str) -> str:
    base = _style_class(style)
    return f"""<!-- Button 组件 -->
<button
  class="px-6 py-2.5 font-medium text-white transition-all duration-200
         hover:scale-[1.02] active:scale-[0.98] {base}"
  style="background:{primary};">
  点击按钮
</button>"""


def gen_card(primary: str, style: str) -> str:
    base = _style_class(style)
    return f"""<!-- Card 组件 -->
<div class="max-w-sm p-5 bg-white {base}">
  <div class="flex items-center gap-3 mb-3">
    <div class="w-10 h-10 rounded-full" style="background:{primary};"></div>
    <div>
      <h3 class="font-semibold text-gray-900">标题文字</h3>
      <p class="text-xs text-gray-500">副标题 · 时间</p>
    </div>
  </div>
  <p class="text-sm text-gray-700 leading-relaxed">
    这里是卡片正文，可以放简介、摘要或状态信息。
  </p>
  <button class="mt-4 text-sm font-medium" style="color:{primary};">
    查看详情 →
  </button>
</div>"""


def gen_navbar(primary: str, style: str) -> str:
    return f"""<!-- Navbar 顶部导航 -->
<nav class="flex items-center justify-between px-6 h-14 bg-white border-b border-gray-100">
  <div class="flex items-center gap-2">
    <div class="w-7 h-7 rounded-lg" style="background:{primary};"></div>
    <span class="font-bold text-gray-900">LogoName</span>
  </div>
  <ul class="flex gap-6 text-sm text-gray-600">
    <li class="font-medium" style="color:{primary};">首页</li>
    <li class="cursor-pointer hover:text-gray-900">检测</li>
    <li class="cursor-pointer hover:text-gray-900">报告</li>
    <li class="cursor-pointer hover:text-gray-900">我的</li>
  </ul>
  <button class="px-4 py-1.5 rounded-lg text-white text-sm" style="background:{primary};">
    登录
  </button>
</nav>"""


def gen_tabbar(primary: str, style: str) -> str:
    return f"""<!-- 移动端 TabBar -->
<div class="fixed bottom-0 left-0 right-0 flex justify-around bg-white border-t border-gray-100 py-2">
  <div class="flex flex-col items-center gap-0.5" style="color:{primary};">
    <img src="https://api.iconify.design/tabler/home-filled.svg" width="22" />
    <span class="text-[10px] font-medium">首页</span>
  </div>
  <div class="flex flex-col items-center gap-0.5 text-gray-400">
    <img src="https://api.iconify.design/tabler/camera.svg" width="22" />
    <span class="text-[10px]">检测</span>
  </div>
  <div class="flex flex-col items-center gap-0.5 text-gray-400">
    <img src="https://api.iconify.design/tabler/file-text.svg" width="22" />
    <span class="text-[10px]">报告</span>
  </div>
  <div class="flex flex-col items-center gap-0.5 text-gray-400">
    <img src="https://api.iconify.design/tabler/user.svg" width="22" />
    <span class="text-[10px]">我的</span>
  </div>
</div>"""


def gen_login_form(primary: str, style: str) -> str:
    base = _style_class(style)
    return f"""<!-- 登录表单 -->
<form class="w-full max-w-sm p-8 bg-white {base}">
  <h2 class="text-2xl font-bold text-gray-900 mb-1">欢迎回来</h2>
  <p class="text-sm text-gray-500 mb-6">登录以继续使用</p>

  <label class="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
  <input type="email" placeholder="you@example.com"
    class="w-full h-11 px-3 mb-4 rounded-lg border border-gray-200 focus:outline-none"
    style="--tw-ring-color:{primary};" />

  <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
  <input type="password" placeholder="••••••••"
    class="w-full h-11 px-3 mb-2 rounded-lg border border-gray-200 focus:outline-none" />

  <div class="flex justify-end mb-5">
    <a class="text-xs" style="color:{primary};" href="#">忘记密码？</a>
  </div>

  <button type="submit"
    class="w-full h-11 rounded-lg font-semibold text-white transition-transform active:scale-[0.98]"
    style="background:{primary};">
    登录
  </button>

  <p class="text-xs text-gray-500 text-center mt-4">
    还没账号？<a style="color:{primary};" href="#">立即注册</a>
  </p>
</form>"""


def gen_report_card(primary: str, style: str) -> str:
    """针对"头皮检测报告"这种健康类 APP 定制的卡片。"""
    base = _style_class(style)
    return f"""<!-- 检测报告卡片 -->
<div class="max-w-sm p-5 bg-white {base}">
  <div class="flex items-center justify-between mb-4">
    <div>
      <p class="text-xs text-gray-500">2025-05-06 14:32</p>
      <h3 class="text-lg font-bold text-gray-900">头皮检测报告</h3>
    </div>
    <span class="px-3 py-1 rounded-full text-xs font-medium text-white"
          style="background:#52B788;">健康</span>
  </div>

  <!-- 环形得分 -->
  <div class="flex items-center gap-4 py-3 border-y border-gray-100 mb-3">
    <div class="relative w-20 h-20 rounded-full flex items-center justify-center"
         style="background:conic-gradient({primary} 0 86%, #E5E7EB 86% 100%);">
      <div class="w-14 h-14 rounded-full bg-white flex items-center justify-center">
        <span class="text-xl font-bold" style="color:{primary};">86</span>
      </div>
    </div>
    <div class="flex-1 space-y-1.5 text-sm">
      <div class="flex justify-between"><span class="text-gray-500">油脂</span><span class="font-medium">正常</span></div>
      <div class="flex justify-between"><span class="text-gray-500">毛囊</span><span class="font-medium">良好</span></div>
      <div class="flex justify-between"><span class="text-gray-500">敏感度</span><span class="font-medium text-amber-500">轻度</span></div>
    </div>
  </div>

  <button class="w-full h-10 rounded-lg font-medium text-white text-sm"
          style="background:{primary};">查看完整报告</button>
</div>"""


def gen_list_item(primary: str, style: str) -> str:
    return f"""<!-- 列表项 -->
<div class="flex items-center gap-3 p-3 bg-white rounded-xl hover:bg-gray-50 cursor-pointer">
  <div class="w-10 h-10 rounded-lg flex items-center justify-center"
       style="background:{primary}20;">
    <img src="https://api.iconify.design/tabler/file-text.svg" width="20" style="filter:hue-rotate(0deg);" />
  </div>
  <div class="flex-1 min-w-0">
    <p class="font-medium text-gray-900 truncate">检测报告 · 第 12 次</p>
    <p class="text-xs text-gray-500">今天 14:32 · 整体评分 86</p>
  </div>
  <img src="https://api.iconify.design/tabler/chevron-right.svg" width="18" class="opacity-40" />
</div>"""


def gen_empty_state(primary: str, style: str) -> str:
    return f"""<!-- 空状态 -->
<div class="flex flex-col items-center justify-center py-16 text-center">
  <img src="https://api.iconify.design/tabler/mood-empty.svg" width="64" class="opacity-30 mb-4" />
  <p class="font-medium text-gray-700 mb-1">还没有检测记录</p>
  <p class="text-sm text-gray-400 mb-5">完成第一次检测，开始记录你的头皮状态</p>
  <button class="px-5 py-2 rounded-lg text-white text-sm font-medium"
          style="background:{primary};">立即检测</button>
</div>"""


GENERATORS = {
    "button":       gen_button,
    "card":         gen_card,
    "navbar":       gen_navbar,
    "tabbar":       gen_tabbar,
    "login_form":   gen_login_form,
    "report_card":  gen_report_card,
    "list_item":    gen_list_item,
    "empty_state":  gen_empty_state,
}


def to_react(html_code: str) -> str:
    """极简的 HTML → React JSX 转换：class → className, style="" → style={{}}"""
    import re
    code = html_code.replace(' class="', ' className="')
    # style="a:b;c:d;" → style={{a:"b",c:"d"}}
    def _style(m):
        body = m.group(1)
        pairs = [p.strip() for p in body.split(";") if ":" in p]
        js = ", ".join(
            f'{k.strip().replace("-", "_")}: "{v.strip()}"' for k, v in (p.split(":", 1) for p in pairs)
        )
        # 中划线属性转驼峰
        js = re.sub(r'(\w+)_(\w)', lambda x: x.group(1) + x.group(2).upper(), js)
        return f'style={{{{ {js} }}}}'
    code = re.sub(r'style="([^"]+)"', _style, code)
    # 注释
    code = re.sub(r'<!--\s*(.*?)\s*-->', r'{/* \1 */}', code, flags=re.S)
    return code


def handler(args):
    params = args.input if hasattr(args, "input") else args.get("input", args)

    component = (params.get("component") or "").lower().strip()
    framework = (params.get("framework") or "html_tailwind").lower()
    primary   = params.get("primary_color") or "#4A90A4"
    style     = (params.get("style") or "minimal").lower()

    if component not in GENERATORS:
        return {
            "code": "",
            "preview_notes": f"不支持的组件 '{component}'。可选：{list(GENERATORS.keys())}",
            "dependencies": [],
        }

    code = GENERATORS[component](primary, style)

    if framework == "react_tailwind":
        jsx = to_react(code)
        code = f"""export default function Demo() {{
  return (
    {jsx}
  );
}}"""

    deps = ["tailwindcss"]
    if framework == "react_tailwind":
        deps.append("react")

    return {
        "code": code,
        "preview_notes": f"组件 '{component}' · 主色 {primary} · 风格 {style} · 框架 {framework}。"
                         f"在 <head> 引入 Tailwind CDN 即可直接预览：<script src=\"https://cdn.tailwindcss.com\"></script>",
        "dependencies": deps,
    }


if __name__ == "__main__":
    import json

    class _A:
        input = {"component": "report_card", "primary_color": "#4A90A4", "style": "glass"}

    print(json.dumps(handler(_A), ensure_ascii=False, indent=2))
