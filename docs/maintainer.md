# 维护与预览

[首页](../README.md) · [贡献指南](../CONTRIBUTING.md)

## 看成品

双击根目录的 `index.html` 即可。页面把插画、文章正文、脚本和样式都内嵌在一个文件里，可以单独发送。建议使用近期版本的 Chrome、Edge、Firefox 或 Safari。阅读正文和答题都不需要联网。外部原文链接需要联网。

选中的场景、最后一份个人榜单、收藏和已保存的自测结果保存在本机当前浏览器，未做账户同步。直接打开本地文件时，不同浏览器对本地存储的处理可能不同。重要记录请在“我的收藏”中导出 Markdown 学习单。导出只供留存，不含自动导入功能。

## 修改内容

| 要改的东西 | 对应文件 |
| --- | --- |
| 每项技能、工作样例、练习与答案 | `articles/*.md`，避开自动评级段 |
| 首页与方法文档 | `src/readme.template.md` 和 `src/method.template.md` |
| 分类目录顺序、全部来源 | `src/order.json` 与 `src/sources.json` |
| 场景假设、逐项评级与理由 | `src/ratings.json` |
| 评分、分档、同分规则、改变频率后的名次 | `src/ranking.js` |
| 网页榜单、个人设置与评分明细 | `src/board.js`、`src/board.css` |
| 海报排版、预览、下载和系统分享 | `src/poster.js`、`src/poster.css`、`assets/site-qr.json` |
| GitHub 与网页链接预览 | `assets/social.png`、`src/index.template.html` |
| 三问自测、搜索、筛选与时间公式 | `src/guide.js` |
| 页面、样式与图标 | `src/index.template.html`、`src/style.css`、`src/icons.js` |
| 目录、阅读页、研究速读与计算器 | `src/directory.js`、`src/reader.js`、`src/features.js` |
| 会话、收藏、自测和导出 | `src/app.js` |
| 文章解析、生成、验证 | `tools/content.mjs`、`tools/ratings.mjs`、`tools/build.mjs`、`tools/test.mjs` |

安装 Node.js 18 或更高版本后，在仓库根目录运行以下命令，无需安装依赖。

```sh
node tools/build.mjs
npm test
```

Windows 的 PowerShell 若限制运行 npm.ps1，可运行 `npm.cmd test`。只想核对生成文件是否落后，可运行 `node tools/build.mjs --check`。这些命令不依赖 GitHub 账号。

请改文章源文件和模板。`index.html`、`README.md`、`docs/ranking.md`、`docs/method.md`、`docs/ideas.md`、`docs/examples.md` 和 `docs/sources.md` 都会重新生成。更新首页布局后，用浏览器重新取首页截图存入 `assets/preview.png`。

### 调整排行榜

[榜单和逐项解释](ranking.md)列出了分档和取舍。每个场景的使用频率是编辑假设。变更规则时先列出能令排序反转的具体任务，避免为了某个理想名次倒推分值。

1. 在 [评分数据](../src/ratings.json) 的 `profiles` 中维护场景说明和首页的简短理由。每项技能的 `usage` 数组按相同顺序填入 0 到 4 的频率档。0 表示暂时没有这个任务。改变场景顺序时要同步调整每一项。`comparisons` 中的 `profile` 和 `pair` 指定示例场景与两项技能，文字说明放在 `lesson`，分差自动计算。
2. 逐项给出单次影响 `impact`（1–4）、人工判断 `judgment`（0–2）、额外门槛 `barrier`（0–2）。分别用 `impactWhy`、`judgmentWhy`、`barrierWhy` 说明哪一步会出错、谁能做判断、需要什么条件。写好榜单短评 `reason`，并在 `when` 里说明哪些任务值得改变顺序。
3. `pick` 对应正文中推荐先试的建议序号（1–3），`lead` 用动词开头，概括该动作。榜单总用时取三条建议的首轮分钟数之和，前三名速练只计各自推荐的一条。用时和细分分数不手填。A/B/C 不计分。
4. 构建只替换文章中 `<!-- rank:start -->` 到 `<!-- rank:end -->` 的评级段。新文章不必手写这段。发现标记不完整会停止构建。文章其余部分仍由作者维护。
5. 用 `npm test` 复核边界和跨页一致性。测试对当前前三名、代表性同分案例和起步用时留有预期。若有意改变排序或用时，请复查场景理由、示例数字和测试预期，并在 PR 里解释差异。

### 引用校对

- 用 S 编号检索 `src/sources.json` 和各篇文章。每条建议至少直接指向一条原始来源。多处引用同一来源要复用编号。撤下来源前先核对哪些判断需要一起改写。
- 单篇研究要核对象、对照、指标和时间。研究预印本明确标注。厂商说明只证明它实际说明的功能与限制。项目中的估时与回本结果来自编辑假设，请保留假设。
- 来源索引显示原文位置与局限。访问验证、网络限制和订阅墙可能影响打开全文。遇到这些情况，可用 DOI、题名、作者、机构或章节名再查，避免把页面能打开当作核对了研究。
- 首页「实用工具」中的三张研究卡片在 `src/features.js`。修改研究后同时核对图表、数值单位、文章和来源。内置检查能发现编号错误，不能替代逐句阅读。

## 在 GitHub 上展示

更新仓库时，把修改过的源文件和重新生成的成品一起提交。请保留隐藏的 `.github/` 和 `.nojekyll`。发布前核对内容、引用和授权范围。

[在线版](https://wangelaine52.github.io/still-worth-learning/) 通过 GitHub Pages 从 `main` 分支的根目录发布。更新时先在本地生成并测试 `index.html`，再将源文件和成品一起推送。在 [Actions](https://github.com/wangelaine52/still-worth-learning/actions) 中确认对应提交部署成功，再打开在线网址检查。迁移仓库后，请在 Settings → Pages 核对发布源，并同步调整 `src/readme.template.md` 里的网址和下载链接。

把锚点加在网址末尾即可直接分享对应内容。例如 [Python 第二条建议](https://wangelaine52.github.io/still-worth-learning/#skill/python/2)、[SQL 对照样例](https://wangelaine52.github.io/still-worth-learning/#skill/sql/kit) 和 [Excel 回本算例](https://wangelaine52.github.io/still-worth-learning/#skill/excel/case)。`#library`、`#tips`、`#sources` 和 `#tools` 分别进入完整榜单、建议、来源和实用工具。文件方式打开时，复制的本地文章路径只在本机相同位置有效。

### 海报和分享预览

- [海报入口](https://wangelaine52.github.io/still-worth-learning/#poster)读取访问者自己当前浏览器的榜单。预览图、下载文件和系统分享使用同一份 PNG。复制文案只包含当前优先项、首轮练习用时和公开首页。并列第三名会全部保留。选择零项时不生成空白海报。
- `assets/site-qr.json` 是公开首页的二维码矩阵，由 ReportLab 4.4.9 的 `qrencoder.QRCode(None, QRErrorCorrectLevel.Q)` 对完整 HTTPS 地址（含末尾斜杠）调用 `addData`、`make` 后取 `modules` 得到。每行按从左到右把深色点写为 1，浅色点写为 0。绘图时另留四个模块的白边。矩阵随构建嵌入网页，运行时无需请求二维码服务。
- 如果迁移地址，同步修改 `tools/build.mjs` 的 `site`、`repo`，重新生成矩阵，核对尺寸检查和 `tools/test.mjs` 中的预期地址。重新构建后，两种配色各导出一份，实际解码验证。检查个人频率未进入分享链接，刷新 README 里的示例海报与首页截图。
- GitHub 仓库社交预览和 Pages 链接预览单独维护。替换 `assets/social.png` 时保留 1280 × 640 PNG、大小低于 1 MB，提交并部署后验证网页的 Open Graph 和 Twitter 卡片链接，再按 [GitHub 预览图设置](https://docs.github.com/zh/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview) 上传同一张图。第三方平台可能缓存旧图。

参考 [GitHub 官方发布源说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 发版前的检查

- 比较四种场景的前三名与分项理由。切到「我的」，确认改频率、取消、应用和切回预设能按预期工作。用分类或评级筛选时应保留总榜名次。展开任意一项的“看分项”，尝试切换对比技能。
- 确认首页上的文章、建议和来源数量与对应目录相符。检查首轮时间和短练习时间有没有混用。
- 在计算器中改变次数和维护时间，检查正收益、持平、负收益和无效输入。
- 在窄屏检查搜索、分类、收藏和三问自测，尤其是换题、后退和重新选择。
- 试答一道题，关闭后重新打开，检查反馈与再答逻辑。
- 将网页单独复制到空文件夹，在离线状态下打开，确认插画与所有条目仍可用。
- 再核对外部来源是否仍支持相应说法。
