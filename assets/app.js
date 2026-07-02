const state = {
  templateText: "",
  sourceText: "",
  standardText: "",
  lesson: null,
};

const $ = (id) => document.getElementById(id);

const defaultLesson = {
  meta: {
    topic: "平均数、众数和中位数",
    grade: "七年级",
    subject: "数学",
    lessonType: "新授课",
    lessonHours: "1课时",
    date: "",
  },
  studentAnalysis:
    "学生已学习数据收集与整理，能进行简单计算，但对统计量反映数据特征的意义理解还需在情境中深化。",
  curriculumRequirement:
    "能结合具体问题理解平均数、中位数、众数的意义，发展数据意识和统计观念。",
  objectives: [
    "理解平均数、中位数、众数的概念，会计算并解释其统计意义。",
    "经历用统计量分析数据的过程，能根据数据特点选择合适统计量。",
  ],
  keyPoints: {
    key: "平均数、中位数、众数的计算及意义。",
    difficult: "根据实际情境选择合适统计量解释数据。",
  },
  tools: "多媒体课件、练习单、数据表格。",
  strategy: "情境引入、任务驱动、合作探究、归纳提升。",
  process: [
    {
      step: "引入",
      time: "5分钟",
      content:
        "回顾数据的收集、整理与描述，引出用平均数、众数和中位数进一步分析数据的需要。",
    },
    {
      step: "新课",
      time: "20分钟",
      content:
        "通过实际数据任务理解平均数、中位数、众数的概念，比较它们反映数据特征的不同角度。",
    },
    {
      step: "例题",
      time: "10分钟",
      content:
        "完成平均数、中位数、众数及加权平均数计算练习，分析易错点并说明统计意义。",
    },
    {
      step: "总结",
      time: "5分钟",
      content:
        "从概念、算法和统计意义三个方面梳理本节课内容，强调统计量的适用情境。",
    },
    {
      step: "作业",
      time: "课后",
      content:
        "完成教材对应练习，选择一组生活数据计算三个统计量并说明它们反映的信息。",
    },
  ],
  blackboardDesign:
    "平均数、众数和中位数：概念；计算方法；统计意义；适用情境。",
  homework:
    "基础题：计算平均数、中位数、众数。提升题：结合生活数据选择合适统计量说明理由。",
  reflection: "关注学生是否能用统计量解释数据特征，课后根据练习反馈调整例题梯度。",
};

function init() {
  if (window.lucide) lucide.createIcons();
  $("lessonDate").valueAsDate = new Date();
  $("apiBaseUrl").value =
    localStorage.getItem("lessonPlanApiBase") || $("apiBaseUrl").value;

  bindFile("templateFile", "templateName", "templateText");
  bindFile("sourceFile", "sourceName", "sourceText", updateTopicFromFile);
  bindFile("standardFile", "standardName", "standardText");

  $("apiBaseUrl").addEventListener("change", () => {
    localStorage.setItem("lessonPlanApiBase", normalizeApiBase($("apiBaseUrl").value));
    $("apiBaseUrl").value = normalizeApiBase($("apiBaseUrl").value);
  });
  $("checkServerButton").addEventListener("click", checkServer);
  $("generateButton").addEventListener("click", generateLesson);
  $("downloadButton").addEventListener("click", downloadDocx);
}

function bindFile(inputId, labelId, targetKey, afterLoad) {
  $(inputId).addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    $(labelId).textContent = file.name;
    state[targetKey] = await readFileText(file);
    if (afterLoad) afterLoad(file, state[targetKey]);
  });
}

async function readFileText(file) {
  if (file.name.toLowerCase().endsWith(".txt")) {
    return file.text();
  }
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return normalizeText(result.value);
}

function normalizeText(text) {
  return String(text || "")
    .replace(/\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function updateTopicFromFile(file, text) {
  const match = text.match(/课题\s*([^\n]{2,40})/);
  if (match) $("topic").value = match[1].trim();
}

function normalizeApiBase(url) {
  return String(url || "").trim().replace(/\/+$/, "");
}

async function checkServer() {
  const status = $("serverStatus");
  status.className = "status-pill";
  status.textContent = "检测中";
  try {
    const response = await fetch(`${normalizeApiBase($("apiBaseUrl").value)}/health`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    status.textContent = "正常";
    status.classList.add("ok");
  } catch {
    status.textContent = "未连接";
    status.classList.add("warn");
  }
}

async function generateLesson() {
  const button = $("generateButton");
  button.disabled = true;
  button.querySelector("span").textContent = "生成中";
  try {
    const payload = buildPayload();
    const apiBase = normalizeApiBase($("apiBaseUrl").value);
    let lesson;
    if (apiBase) {
      try {
        const response = await fetch(`${apiBase}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(await response.text());
        const data = await response.json();
        lesson = data.lesson || data;
      } catch (error) {
        console.warn("Proxy generation failed, using local draft.", error);
        lesson = buildLocalDraft(payload);
      }
    } else {
      lesson = buildLocalDraft(payload);
    }
    state.lesson = normalizeLesson(lesson);
    renderPreview(state.lesson);
    $("downloadButton").disabled = false;
  } finally {
    button.disabled = false;
    button.querySelector("span").textContent = "生成教案";
    if (window.lucide) lucide.createIcons();
  }
}

function buildPayload() {
  return {
    requirements: {
      template: "保持教学设计.docx表格栏目：学情分析、课标要求、教学目标、教学重难点、教学手段、学科策略和学法指导、教学过程、板书设计、分层作业、课后自评和反思。",
      source: "内容严格依据0703教案资源；每个教学环节都要生成。",
      concise: "学情分析精简；教学目标两条；课标要求一条；各条目简短。",
    },
    meta: {
      topic: $("topic").value.trim(),
      grade: $("grade").value.trim(),
      subject: $("subject").value.trim(),
      lessonType: $("lessonType").value.trim(),
      date: $("lessonDate").value,
    },
    templateText: state.templateText,
    sourceText: state.sourceText,
    standardText: state.standardText,
  };
}

function buildLocalDraft(payload) {
  const lesson = JSON.parse(JSON.stringify(defaultLesson));
  lesson.meta.topic = payload.meta.topic || lesson.meta.topic;
  lesson.meta.grade = payload.meta.grade || lesson.meta.grade;
  lesson.meta.subject = payload.meta.subject || lesson.meta.subject;
  lesson.meta.date = payload.meta.date || lesson.meta.date;
  const parts = String(payload.meta.lessonType || "").split(/\s+/);
  lesson.meta.lessonType = parts[0] || "新授课";
  lesson.meta.lessonHours = parts.slice(1).join(" ") || "1课时";
  lesson.curriculumRequirement =
    pickStandardLine(payload.standardText, lesson.meta.topic) ||
    lesson.curriculumRequirement;
  return lesson;
}

function pickStandardLine(text, topic) {
  const keywords = topic.split(/[、，,和\s]+/).filter(Boolean);
  const lines = normalizeText(text)
    .split(/[。；;\n]/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 10 && line.length <= 90);
  return (
    lines.find((line) => keywords.some((keyword) => line.includes(keyword))) ||
    lines.find((line) => /数据|统计|平均数|中位数|众数/.test(line))
  );
}

function normalizeLesson(raw) {
  raw = raw || {};
  const lesson = { ...defaultLesson, ...raw };
  lesson.meta = { ...defaultLesson.meta, ...(raw.meta || {}) };
  lesson.keyPoints = { ...defaultLesson.keyPoints, ...(raw.keyPoints || {}) };
  lesson.objectives = Array.isArray(raw.objectives)
    ? raw.objectives.slice(0, 2)
    : defaultLesson.objectives;
  while (lesson.objectives.length < 2) {
    lesson.objectives.push(defaultLesson.objectives[lesson.objectives.length]);
  }
  lesson.process = Array.isArray(raw.process) && raw.process.length
    ? raw.process
    : defaultLesson.process;
  return lesson;
}

function renderPreview(lesson) {
  $("previewTitle").textContent = lesson.meta.topic || "教学设计";
  const processHtml = lesson.process
    .map(
      (item) => `<div class="process-block"><div class="process-title">${escapeHtml(
        item.step
      )} ${escapeHtml(item.time || "")}</div><div>${escapeHtml(item.content)}</div></div>`
    )
    .join("");

  $("preview").innerHTML = `
    <h3 class="lesson-heading">教学设计</h3>
    <div class="meta-line">
      <span>年级：${escapeHtml(lesson.meta.grade)}</span>
      <span>学科：${escapeHtml(lesson.meta.subject)}</span>
      <span>备课教师：</span>
      <span>教研组长检查签字：</span>
    </div>
    <table class="template-table">
      <tr><th>课 题</th><td>${escapeHtml(lesson.meta.topic)}</td><th>课型和课时</th><td>${escapeHtml(
        `${lesson.meta.lessonType} ${lesson.meta.lessonHours}`.trim()
      )}</td><th>时间</th><td>${escapeHtml(lesson.meta.date || "")}</td></tr>
      <tr><th>学情分析</th><td colspan="5">${escapeHtml(lesson.studentAnalysis)}</td></tr>
      <tr><th>课标要求</th><td colspan="5">${escapeHtml(lesson.curriculumRequirement)}</td></tr>
      <tr><th>教学目标</th><td colspan="5">1. ${escapeHtml(lesson.objectives[0])}<br>2. ${escapeHtml(
        lesson.objectives[1]
      )}</td></tr>
      <tr><th>教学重、难点</th><td colspan="5">教学重点：${escapeHtml(
        lesson.keyPoints.key
      )}<br>教学难点：${escapeHtml(lesson.keyPoints.difficult)}</td></tr>
      <tr><th>教学手段</th><td colspan="5">${escapeHtml(lesson.tools)}</td></tr>
      <tr><th>学科策略和<br>学法指导</th><td colspan="5">${escapeHtml(lesson.strategy)}</td></tr>
      <tr><th class="section-title">教学过程</th><td class="section-title" colspan="5">教学过程</td></tr>
      <tr><th>教学步骤<br>预设时间</th><td colspan="5">（教学内容、教学活动、设计意图、学生预设、课堂生成）</td></tr>
      <tr><th>过程设计</th><td colspan="5">${processHtml}</td></tr>
    </table>
    <table class="template-table">
      <tr><th>教学步骤<br>预设时间</th><td>（教学内容、教学活动、设计意图、学生预设、课堂生成）</td></tr>
      <tr><th>环节整理</th><td>${processHtml}</td></tr>
      <tr><th>板书设计</th><td>${escapeHtml(lesson.blackboardDesign)}</td></tr>
      <tr><th>分层作业</th><td>${escapeHtml(lesson.homework)}</td></tr>
      <tr><th>课后自评和<br>反思</th><td>${escapeHtml(lesson.reflection)}</td></tr>
    </table>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, "<br>");
}

async function downloadDocx() {
  if (!state.lesson) return;
  const blob = await createDocx(state.lesson);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${state.lesson.meta.topic || "教学设计"}-教学设计.docx`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function paragraph(text, bold = false, align = docx.AlignmentType.LEFT) {
  return new docx.Paragraph({
    alignment: align,
    spacing: { before: 80, after: 80, line: 300 },
    children: [
      new docx.TextRun({
        text: String(text ?? ""),
        bold,
        font: "Microsoft YaHei",
        size: 22,
      }),
    ],
  });
}

function cell(text, options = {}) {
  const children = Array.isArray(text)
    ? text
    : String(text ?? "")
        .split("\n")
        .map((line) => paragraph(line, options.bold));
  return new docx.TableCell({
    children,
    columnSpan: options.columnSpan,
    width: options.width
      ? { size: options.width, type: docx.WidthType.PERCENTAGE }
      : undefined,
    margins: { top: 120, bottom: 120, left: 120, right: 120 },
    verticalAlign: docx.VerticalAlign.CENTER,
    shading: options.header ? { fill: "F7F9FC" } : undefined,
  });
}

function row(cells) {
  return new docx.TableRow({ children: cells });
}

async function createDocx(lesson) {
  const processText = lesson.process
    .map((item) => `${item.step}（${item.time || ""}）：${item.content}`)
    .join("\n");
  const doc = new docx.Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, right: 720, bottom: 900, left: 720 },
          },
        },
        children: [
          paragraph("教学设计", true, docx.AlignmentType.CENTER),
          paragraph(
            `年级 ${lesson.meta.grade}    学科 ${lesson.meta.subject}    备课教师        教研组长检查签字`,
            false,
            docx.AlignmentType.CENTER
          ),
          makeMainTable(lesson, processText),
          makeTailTable(lesson, processText),
        ],
      },
    ],
  });
  return docx.Packer.toBlob(doc);
}

function makeMainTable(lesson, processText) {
  return new docx.Table({
    width: { size: 100, type: docx.WidthType.PERCENTAGE },
    rows: [
      row([
        cell("课 题", { header: true, width: 15 }),
        cell(lesson.meta.topic, { width: 25 }),
        cell("课型和课时", { header: true, width: 15 }),
        cell(`${lesson.meta.lessonType} ${lesson.meta.lessonHours}`.trim(), { width: 15 }),
        cell("时间", { header: true, width: 12 }),
        cell(lesson.meta.date || "", { width: 18 }),
      ]),
      row([cell("学情分析", { header: true }), cell(lesson.studentAnalysis, { columnSpan: 5 })]),
      row([cell("课标要求", { header: true }), cell(lesson.curriculumRequirement, { columnSpan: 5 })]),
      row([
        cell("教学目标", { header: true }),
        cell(`1. ${lesson.objectives[0]}\n2. ${lesson.objectives[1]}`, { columnSpan: 5 }),
      ]),
      row([
        cell("教学重、难点", { header: true }),
        cell(`教学重点：${lesson.keyPoints.key}\n教学难点：${lesson.keyPoints.difficult}`, {
          columnSpan: 5,
        }),
      ]),
      row([cell("教学手段", { header: true }), cell(lesson.tools, { columnSpan: 5 })]),
      row([cell("学科策略和\n学法指导", { header: true }), cell(lesson.strategy, { columnSpan: 5 })]),
      row([cell("教学过程", { header: true }), cell("教学过程", { columnSpan: 5, header: true })]),
      row([
        cell("教学步骤\n预设时间", { header: true }),
        cell("（教学内容、教学活动、设计意图、学生预设、课堂生成）", { columnSpan: 5 }),
      ]),
      row([cell("过程设计", { header: true }), cell(processText, { columnSpan: 5 })]),
    ],
  });
}

function makeTailTable(lesson, processText) {
  return new docx.Table({
    width: { size: 100, type: docx.WidthType.PERCENTAGE },
    rows: [
      row([
        cell("教学步骤\n预设时间", { header: true, width: 18 }),
        cell("（教学内容、教学活动、设计意图、学生预设、课堂生成）", { width: 82 }),
      ]),
      row([cell("环节整理", { header: true }), cell(processText)]),
      row([cell("板书设计", { header: true }), cell(lesson.blackboardDesign)]),
      row([cell("分层作业", { header: true }), cell(lesson.homework)]),
      row([cell("课后自评和\n反思", { header: true }), cell(lesson.reflection)]),
    ],
  });
}

init();