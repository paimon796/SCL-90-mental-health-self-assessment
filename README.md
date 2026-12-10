# 心境自评 · 多维度心理健康自评系统（SCL-90 原型 · 纯静态隐私版）

原型参考临床通用 **SCL-90 症状自评量表**（90 题、1–5 级李克特评分、10 大核心维度）构建的纯静态 Web 应用，支持一键部署至 **GitHub Pages (`https://<username>.github.io`)**。所有作答进度与历史测评报告均仅保存在用户浏览器本地 `localStorage` 中，数据零上传，充分保护心理隐私。

> **免责声明**：本系统仅用于个人心理健康状态的自我觉察与阶段性参考，不构成任何临床医学诊断或处方依据。如遇持续严重困扰，请及时前往正规医院精神心理科就诊或拨打全国统一心理援助热线 `12356`。

## 核心特性

- **标准化题库与校验**：90 道完整 SCL-90 题目与 10 个核心维度精准映射，通过 Zod Schema 严格校验，内置危机条目预警标记（Q15 / Q59）。
- **核心计分引擎（`src/lib/scoring-engine.ts`）**：纯函数实现总分、总均分（GSI）、阴性/阳性项目数、阳性症状均分（PSDI）及 10 项子因子分与分级计算，并通过 Vitest 单元测试覆盖。
- **极致做题体验**：
  - 防刷新本地自动保存（Zustand `localStorage` 实时持久化，刷新或关闭重开自动提示继续作答）。
  - 点击选项自动平滑跳转下一题（220ms 柔和反馈防误触）。
  - 支持键盘快捷键（`1`–`5` 选择，`←` / `→` 切题）与 90 题答题卡抽屉快速跳转。
  - 顶部吸顶进度条 + 阶段里程碑温和鼓励提示。
- **专业可视化报告与温和解读**：
  - Recharts 十维度雷达图 + 各维度柱状/常模折线对比图 + 历次测评 GSI 趋势折线图。
  - 内置临床常模温和解读引擎（流式呈现、去病理化、含 3 条可落地日常调适建议与危机援助热线）。
  - 针对 `@media print` 优化，支持一键打印 / 保存为 PDF 报告。

## 发布到 `https://<你的用户名>.github.io`

本项目已内置 `.github/workflows/deploy.yml` 自动部署工作流，按以下 3 步即可上线：

1. 在 GitHub 上新建一个公开仓库，名称设为 **`<你的GitHub用户名>.github.io`**（若使用其他仓库名，工作流也会自动适配子路径）。
2. 在本项目目录推送代码到 `main` 分支：
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "feat: initial SCL-90 mental health assessment app"
   git remote add origin https://github.com/<你的GitHub用户名>/<你的GitHub用户名>.github.io.git
   git push -u origin main
   ```
3. 打开该 GitHub 仓库的 **Settings → Pages → Build and deployment → Source**，将发布源选为 **GitHub Actions**。
4. 等待约 1 分钟 Actions 运行完成，即可访问 `https://<你的GitHub用户名>.github.io`！

## 本地开发与测试

```powershell
npm install
npm test
npm run dev
```
