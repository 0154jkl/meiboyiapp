"""
Coze 插件 4 · design_critique
========================================
功能：基于尼尔森 10 项可用性启发式（Nielsen's 10 Usability Heuristics）+ 无障碍要点，
      对用户描述的设计进行规则扫描，返回评分、问题列表与具体修改建议。
依赖：无（规则引擎，关键词匹配）

-------- Coze 插件配置区 --------
入参 Schema:
{
  "description": { "type": "string", "required": true, "description": "设计描述或已知页面结构" },
  "platform":    { "type": "string", "required": false, "description": "mobile / desktop / web" },
  "focus":       { "type": "string", "required": false, "description": "usability / accessibility / visual / all(默认)" }
}
出参 Schema:
{
  "score":   { "type": "number" },
  "issues":  { "type": "array"  },
  "summary": { "type": "string" }
}
---------------------------------
"""

import re
from typing import Dict, Any, List

# 规则：关键词/反关键词 → 问题
RULES: List[Dict[str, Any]] = [
    {
        "id": "H1_visibility",
        "heuristic": "H1 · 系统状态可见性",
        "category": "usability",
        "missing_keywords": ["加载", "loading", "进度", "反馈", "成功提示", "toast"],
        "severity": "high",
        "suggestion": "未发现加载/反馈提示。建议：①异步操作必须有 loading（按钮 spinner 或骨架屏）；②操作完成后给 toast 反馈（成功/失败）。",
    },
    {
        "id": "H2_match",
        "heuristic": "H2 · 贴近真实世界",
        "category": "usability",
        "bad_keywords": ["报错码", "error 500", "null", "undefined", "404 not found"],
        "severity": "medium",
        "suggestion": "出现技术性错误文案。改用用户听得懂的话，例如 \"网络有点慢，稍后再试一下\" 代替 \"Error 500\"。",
    },
    {
        "id": "H3_control",
        "heuristic": "H3 · 用户控制与自由",
        "category": "usability",
        "missing_keywords": ["返回", "取消", "关闭", "撤销", "back", "cancel"],
        "severity": "high",
        "suggestion": "缺少退出/返回入口。至少保证：①每个非首页页面左上角有返回；②破坏性操作（删除/支付）必须有二次确认。",
    },
    {
        "id": "H4_consistency",
        "heuristic": "H4 · 一致性与标准",
        "category": "visual",
        "bad_keywords": ["不同按钮样式", "多种圆角", "混用图标风格"],
        "severity": "medium",
        "suggestion": "发现样式不统一。建议定义全局圆角/间距/图标风格 token，同一产品内图标只混用 1 套（如只用 Tabler）。",
    },
    {
        "id": "H5_error_prevention",
        "heuristic": "H5 · 错误预防",
        "category": "usability",
        "bad_keywords": ["直接删除", "无提示删除", "立即支付"],
        "severity": "high",
        "suggestion": "破坏性/不可逆操作缺少保护。加二次确认 Dialog，高风险场景（支付、注销）要输入验证。",
    },
    {
        "id": "H6_recognition",
        "heuristic": "H6 · 识别优于记忆",
        "category": "usability",
        "bad_keywords": ["纯文字导航", "隐藏功能", "手势唤出"],
        "severity": "medium",
        "suggestion": "功能过度依赖用户记忆。核心功能尽量可见（图标+文字），手势作为辅助而非唯一入口。",
    },
    {
        "id": "H7_efficiency",
        "heuristic": "H7 · 使用灵活性与高效",
        "category": "usability",
        "missing_keywords": ["快捷", "批量", "常用", "最近"],
        "severity": "low",
        "suggestion": "可为高频用户提供快捷路径（最近使用、批量操作、键盘快捷键）。",
    },
    {
        "id": "H8_aesthetic",
        "heuristic": "H8 · 美观与极简",
        "category": "visual",
        "bad_keywords": ["大量文字", "满屏按钮", "多种颜色", "闪烁", "彩虹"],
        "severity": "medium",
        "suggestion": "视觉负载过高。原则：一屏一个主目标、强调色不超过 1 个、禁止持续闪烁动效（WCAG 2.3.1）。",
    },
    {
        "id": "H9_recover",
        "heuristic": "H9 · 帮助用户识别并从错误中恢复",
        "category": "usability",
        "missing_keywords": ["错误提示", "重试", "如何解决"],
        "severity": "medium",
        "suggestion": "错误态缺少恢复路径。错误文案三要素：①发生了什么 ②为什么 ③下一步怎么办（给"重试""联系客服"按钮）。",
    },
    {
        "id": "H10_help",
        "heuristic": "H10 · 帮助与文档",
        "category": "usability",
        "missing_keywords": ["帮助", "引导", "新手", "教程", "onboarding"],
        "severity": "low",
        "suggestion": "首次使用无引导。建议：首次进入加 3-5 步新手引导，复杂功能旁加 ? 帮助图标。",
    },
    # —— 无障碍 ——
    {
        "id": "A11Y_contrast",
        "heuristic": "A11Y · 对比度",
        "category": "accessibility",
        "bad_keywords": ["浅灰文字", "灰色按钮", "白底浅色"],
        "severity": "high",
        "suggestion": "文字对比度可能不足。正文需 ≥ 4.5:1（WCAG AA），大字 ≥ 3:1。避免在白底用 #CCCCCC 以下的灰。",
    },
    {
        "id": "A11Y_tap",
        "heuristic": "A11Y · 点击热区",
        "category": "accessibility",
        "platform_only": "mobile",
        "missing_keywords": ["44", "48", "热区"],
        "severity": "medium",
        "suggestion": "移动端触控元素最小尺寸 iOS 44×44pt、Android 48×48dp，否则误触率显著上升。",
    },
    {
        "id": "A11Y_alt",
        "heuristic": "A11Y · 替代文本",
        "category": "accessibility",
        "missing_keywords": ["alt", "aria", "screen reader", "无障碍"],
        "severity": "low",
        "suggestion": "图片/图标需要 alt 或 aria-label，否则屏幕阅读器用户无法使用。",
    },
]


def _hit_missing(text: str, kws: List[str]) -> bool:
    """文本里一个关键词都没出现 → 认为缺失"""
    return not any(kw.lower() in text for kw in kws)


def _hit_bad(text: str, kws: List[str]) -> bool:
    """文本里命中任一负面关键词"""
    return any(kw.lower() in text for kw in kws)


SEVERITY_WEIGHT = {"high": 15, "medium": 8, "low": 3}


def handler(args):
    params = args.input if hasattr(args, "input") else args.get("input", args)

    desc     = (params.get("description") or "").lower()
    platform = (params.get("platform")    or "").lower()
    focus    = (params.get("focus")       or "all").lower()

    if not desc.strip():
        return {"score": 0, "issues": [], "summary": "description 不能为空"}

    issues: List[Dict[str, Any]] = []
    score = 100

    for rule in RULES:
        # 类别过滤
        if focus != "all" and rule.get("category") != focus:
            continue
        # 平台过滤
        if rule.get("platform_only") and rule["platform_only"] != platform:
            continue

        hit = False
        if "missing_keywords" in rule and _hit_missing(desc, rule["missing_keywords"]):
            hit = True
        if "bad_keywords" in rule and _hit_bad(desc, rule["bad_keywords"]):
            hit = True

        if hit:
            issues.append({
                "heuristic": rule["heuristic"],
                "category":  rule["category"],
                "severity":  rule["severity"],
                "suggestion": rule["suggestion"],
            })
            score -= SEVERITY_WEIGHT.get(rule["severity"], 5)

    score = max(0, min(100, score))

    # 汇总语
    if score >= 85:
        summary = f"整体不错（{score}分），主要是细节打磨。重点看下面 {len(issues)} 条低优先级建议。"
    elif score >= 65:
        summary = f"及格偏上（{score}分），有 {len(issues)} 个明显可优化点，建议优先处理高严重度项。"
    else:
        summary = f"问题较多（{score}分），共发现 {len(issues)} 条问题。建议按 high→medium→low 顺序迭代。"

    # 按严重度排序
    order = {"high": 0, "medium": 1, "low": 2}
    issues.sort(key=lambda x: order[x["severity"]])

    return {
        "score":   score,
        "issues":  issues,
        "summary": summary,
        "checked_rules": len([r for r in RULES if focus == "all" or r.get("category") == focus]),
    }


if __name__ == "__main__":
    import json

    class _A:
        input = {
            "description": "登录页只有邮箱、密码输入框和一个登录按钮，点击登录没有任何提示，按钮是浅灰色",
            "platform": "mobile",
            "focus": "all",
        }

    print(json.dumps(handler(_A), ensure_ascii=False, indent=2))
