const mammoth = require("mammoth");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} = require("docx");
const fs = require("fs");
const path = require("path");

const inputPath = path.join(__dirname, "毕业论文.docx");
const outputPath = path.join(
  "C:\\Users\\mengxiaonan01\\Desktop",
  "毕业论文_导出版.docx"
);

async function main() {
  // 读取原始 docx 的段落结构
  const result = await mammoth.extractRawText({ path: inputPath });
  const fullText = result.value;
  const lines = fullText.split("\n");

  // 找到第10个大标题 "毕业论文"，从该行开始截取
  let headingCount = 0;
  let startIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.length === 0) continue;
    // 检查是否为大标题行（独立一行，且文字简短，通常是单个词语或短语）
    // 大标题特征：行内容即为标题本身，前后无标点，长度适中
    if (
      trimmed === "毕业论文" ||
      (trimmed.length <= 20 &&
        !trimmed.includes("。") &&
        !trimmed.includes("，") &&
        headingCount < 10 &&
        /^[\u4e00-\u9fa5A-Za-z0-9\s\-\.]+$/.test(trimmed) &&
        trimmed !== "")
    ) {
      headingCount++;
      console.log(`第 ${headingCount} 个大标题候选: "${trimmed}" (行 ${i})`);
      if (headingCount === 10 && trimmed === "毕业论文") {
        startIndex = i;
        break;
      }
    }
  }

  if (startIndex === -1) {
    // 备用方案：直接搜索 "毕业论文" 出现的第10次
    let count = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim() === "毕业论文") {
        count++;
        console.log(
          `找到第 ${count} 个"毕业论文"标题行，位于行 ${i}: "${lines[i]}"`
        );
        if (count === 10) {
          startIndex = i;
          break;
        }
      }
    }
  }

  if (startIndex === -1) {
    // 最后备用：找最后一个"毕业论文"标题
    for (let i = lines.length - 1; i >= 0; i--) {
      if (lines[i].trim() === "毕业论文") {
        startIndex = i;
        console.log(`使用最后一个"毕业论文"标题，位于行 ${i}`);
        break;
      }
    }
  }

  if (startIndex === -1) {
    console.error('未找到"毕业论文"标题，请检查文档结构');
    process.exit(1);
  }

  console.log(`\n开始提取内容，从行 ${startIndex} 开始...`);
  const extractedLines = lines.slice(startIndex);
  console.log(`共提取 ${extractedLines.length} 行内容`);

  // 现在使用 mammoth 读取原始 docx 的段落和样式信息
  const docResult = await mammoth.convertToHtml({ path: inputPath });
  const html = docResult.value;

  // 通过 HTML 分析段落
  const paragraphMatches = html.match(/<(h[1-6]|p)[^>]*>(.*?)<\/(h[1-6]|p)>/gi) || [];

  // 找到第10个标题行对应的段落索引
  let allParas = [];
  const tagRegex = /<(h[1-6]|p)([^>]*)>([\s\S]*?)<\/(h[1-6]|p)>/gi;
  let match;
  while ((match = tagRegex.exec(html)) !== null) {
    const tag = match[1];
    const content = match[3].replace(/<[^>]+>/g, "").trim();
    allParas.push({ tag, content });
  }

  console.log(`\n文档共 ${allParas.length} 个段落（含标题）`);

  // 找第10个 "毕业论文" 大标题
  let paraStartIdx = -1;
  let titleCount = 0;
  for (let i = 0; i < allParas.length; i++) {
    const { tag, content } = allParas[i];
    if (content === "毕业论文") {
      titleCount++;
      console.log(`第 ${titleCount} 个"毕业论文"段落 (${tag}): 行索引 ${i}`);
      if (titleCount === 10) {
        paraStartIdx = i;
        break;
      }
    }
  }

  if (paraStartIdx === -1) {
    // 使用最后一个
    for (let i = allParas.length - 1; i >= 0; i--) {
      if (allParas[i].content === "毕业论文") {
        paraStartIdx = i;
        console.log(`使用最后一个"毕业论文"段落，索引 ${i}`);
        break;
      }
    }
  }

  if (paraStartIdx === -1) {
    console.error('在HTML解析中未找到"毕业论文"标题');
    process.exit(1);
  }

  const selectedParas = allParas.slice(paraStartIdx);
  console.log(`\n提取了 ${selectedParas.length} 个段落，开始生成Word文档...`);

  // 构建 docx 段落
  const docParagraphs = [];
  for (const { tag, content } of selectedParas) {
    if (!content) {
      docParagraphs.push(new Paragraph({ text: "" }));
      continue;
    }

    let para;
    if (tag === "h1") {
      para = new Paragraph({
        text: content,
        heading: HeadingLevel.HEADING_1,
      });
    } else if (tag === "h2") {
      para = new Paragraph({
        text: content,
        heading: HeadingLevel.HEADING_2,
      });
    } else if (tag === "h3") {
      para = new Paragraph({
        text: content,
        heading: HeadingLevel.HEADING_3,
      });
    } else if (tag === "h4") {
      para = new Paragraph({
        text: content,
        heading: HeadingLevel.HEADING_4,
      });
    } else if (tag === "h5") {
      para = new Paragraph({
        text: content,
        heading: HeadingLevel.HEADING_5,
      });
    } else if (tag === "h6") {
      para = new Paragraph({
        text: content,
        heading: HeadingLevel.HEADING_6,
      });
    } else {
      para = new Paragraph({
        children: [new TextRun({ text: content })],
      });
    }
    docParagraphs.push(para);
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: docParagraphs,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  console.log(`\n✅ 文档已保存至: ${outputPath}`);
}

main().catch((err) => {
  console.error("错误:", err);
  process.exit(1);
});
