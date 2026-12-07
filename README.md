# 米游抽卡分析 · Lite

纯静态的《原神》《星穹铁道》《绝区零》配队与抽卡收益分析工具：先算「这套队伍下一金抽什么提升最大」，再据此生成抽卡规划报告。

打开 `index.html` 即可用，无需构建、无需后端。

## 功能

**STEP 01 · 选配队** — 内置多套预设阵容，点击任意成员可换人（全角色库检索）、调整命座 / 星魂 / 影画、切换优先专武与精炼阶数。

**STEP 02 · 下一金抽什么** — 按「每金带来的整队伤害提升百分比」自动排序候选，直接给出下一金的性价比队列，而不是只看角色单体强度。

**STEP 03 · AI 深度抽卡报告** — 可选 DeepSeek / Gemini / 通义千问 / 硅基流动 / 任意 OpenAI 兼容接口，也可点「免 Key 速出」用本地引擎基于上方实测排行直接生成完整建议。支持预算（1~4 金）与抽取偏好（性价比 / 强度冲榜 / 备战新版本 / 厨力）两种输入维度。

其他：明暗主题切换、报告一键复制。

## 本地运行

```bash
# 直接双击 index.html 也可以，起个服务更稳妥（相对路径 + fetch 更接近线上环境）
python -m http.server 8080
```

## 部署

### 方式一：GitHub Pages（纯静态）

仓库已含 `.nojekyll`，推送后即可访问：

<https://maozijianjian.github.io/miyou/>

### 方式二：Cloudflare Pages（推荐，含 AI 代理）

`functions/api/ai.js` 是一个 Pages Function，会把前端请求转发给模型厂商，用于绕开浏览器跨域限制，并支持用环境变量兜底 Key（这样访问者不需要自己填 Key）。

- 构建命令：留空
- 输出目录：`/`
- 可选环境变量：`DEEPSEEK_API_KEY`、`GEMINI_API_KEY`、`QWEN_API_KEY`、`SILICONFLOW_API_KEY`、`CUSTOM_AI_API_KEY`

> 静态部署（GitHub Pages）下没有 `/api/ai`，前端会自动回退为浏览器直连模型接口，此时 AI 报告能否使用取决于厂商是否开放 CORS：Gemini 通常可用，DeepSeek 等厂商可能被浏览器拦截，建议改用 Cloudflare Pages 或点「免 Key 速出」。

## 目录结构

```
index.html              页面骨架（三步流程 + 两个弹窗）
css/lite.css            全部样式（含明暗主题变量）
js/pull-engine.js       伤害与每金收益计算引擎
js/pull-app.js          交互、渲染、AI 调用与 Markdown 输出
data/pull-data.js       角色 / 卡池基础数据
data/constellations.js  命座·星魂·影画数据
data/equipment.js       武器 / 光锥 / 音擎数据
functions/api/ai.js     Cloudflare Pages Function：/api/ai 模型代理
.nojekyll               关闭 GitHub Pages 的 Jekyll 处理
```

## 说明

- API Key 只保存在浏览器 localStorage，不会上传到任何服务器。
- 伤害与收益为按公开数值建模的估算，用于横向比较，不等同于游戏内实战手感；角色与卡池数据随版本更新，欢迎提交 Issue / PR 补充。
- 本项目与米哈游无关联，《原神》《崩坏：星穹铁道》《绝区零》及相关素材版权归米哈游所有。
