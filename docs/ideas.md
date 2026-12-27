# 54 条建议逐条查

[返回目录](../README.md) · [估时与分级](method.md) · [来源及局限](sources.md)

表中每行都可以单独试。时间按第一次练习估算。点击技能名，按序号找到成本细目、不宜继续投入的情形和依据。A 表示有直接依据，B 需要从相近条件推断，C 属于经验判断。

## 编程与数据

| 篇目与序号 | 建议 | 首次估时 | 可以核对的结果 | 依据与原文 |
| --- | --- | ---: | --- | --- |
| [Excel 公式](../articles/excel.md) · 1 | 用一笔模拟订单查出漏算 | 10 分钟 | 在范围内新增一笔已收 100 元，总额应加 100 元。只把付款状态改为未收，总额应回到原值。两步能分别检验取数范围和筛选条件。 | A · [S05 · SUMIF](https://support.microsoft.com/zh-cn/excel/functions/sumif-function) |
| [Excel 公式](../articles/excel.md) · 2 | 把每次重选范围改成追加一行 | 20 分钟 | 将固定的列号范围改为表名和列名。下一次只要记录确实进入表内，求和引用会随表扩展，交接的人也看得出公式用了哪一列。 | A · [S06 · 结构化引用](https://support.microsoft.com/zh-cn/excel/using-structured-references-with-excel-tables) |
| [Excel 公式](../articles/excel.md) · 3 | 算清维护费，再做自动化 | 40 分钟 | 得到一次真实的新旧耗时对比和一份失败清单。下月要不要继续投入，可以拿使用次数乘单次节省，减去维护再决定。 | C · [S06 · 结构化引用](https://support.microsoft.com/zh-cn/excel/using-structured-references-with-excel-tables)、[S04 · 可复查的工作流](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1005510) |
| [Python 编程](../articles/python.md) · 1 | 分清零、空值和空字符串 | 15 分钟 | 给定 0、空字符串、None 和 2，能在运行前说出两种条件各保留哪些值。把“只删 None”准确写成 `x is not None`。 | A · [S01 · Python 逻辑值](https://docs.python.org/zh-cn/3/library/stdtypes.html#truth-value-testing) |
| [Python 编程](../articles/python.md) · 2 | 把最贵的一次错误留下做测试 | 25 分钟 | 原先错误的条件应当触发失败，改正后测试通过。以后别人改同一段代码，你能立即检查这一个旧问题有没有重现。 | A · [S02 · Python 单元测试](https://docs.python.org/zh-cn/3/library/unittest.html)、[S01 · Python 逻辑值](https://docs.python.org/zh-cn/3/library/stdtypes.html#truth-value-testing) |
| [Python 编程](../articles/python.md) · 3 | 需要接手维护，就独立改一次规则 | 35 分钟 | 下次有人问“为什么这一行不见了”，你有一份能重跑的副本，能指到删行的条件，也能恢复旧结果。 | B · [S03 · 新手学库实验](https://arxiv.org/abs/2601.20245)、[S04 · 可复查的工作流](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1005510) |
| [统计思维](../articles/stats.md) · 1 | 同一行写出相对变化和百分点 | 10 分钟 | 从 2% 到 3%，可以同时报告“提高 1 个百分点”和“相对增长 50%”。两期若各有一万人，分子相差 100 人。 | A · [S11 · 百分比与百分点](https://www.stats.gov.cn/zs/tjws/tjbk/202301/t20230101_1912934.html) |
| [统计思维](../articles/stats.md) · 2 | 把“平均”改写成“平均每谁” | 15 分钟 | 明确“平均每家店”和“平均每位顾客”给了谁相同权重。以后看见总计行，知道应该向制表人补要哪一列。 | A · [S10 · 加权平均](https://itl.nist.gov/div898/software/dataplot/refman2/ch2/weigmean.pdf#page=1)、[S12 · 表里的一行](https://learn.microsoft.com/zh-cn/power-bi/guidance/star-schema) |
| [统计思维](../articles/stats.md) · 3 | 宣布改版有效前，固定一次人群构成 | 30 分钟 | 得到一个可与总趋势并列的数。若固定权重后增幅消失，汇报时就能把人群构成变化单独列出来。 | B · [S10 · 加权平均](https://itl.nist.gov/div898/software/dataplot/refman2/ch2/weigmean.pdf#page=1) |
| [SQL 查询](../articles/sql.md) · 1 | 把人数、订单数和行数各算一遍 | 15 分钟 | 面对客户号 A、A、空值，能预报 `COUNT(*)` 为 3，`COUNT(客户号)` 为 2，`COUNT(DISTINCT 客户号)` 为 1。 | A · [S07 · SQL 聚合函数](https://sqlite.org/lang_aggfunc.html) |
| [SQL 查询](../articles/sql.md) · 2 | 检查连接以后谁多了、谁消失了 | 25 分钟 | 能解释“没下过单的人为何不见了”，并在右表多行时发现左表金额被重复累计。 | A · [S08 · SQL 表连接](https://www.sqlite.org/lang_select.html)、[S12 · 表里的一行](https://learn.microsoft.com/zh-cn/power-bi/guidance/star-schema) |
| [SQL 查询](../articles/sql.md) · 3 | 给常用报表留第二组数据 | 30 分钟 | 区分真正按订单去重和只碰巧按金额去重的查询。留下两组可复跑的输入和输出，下一次改动时可以再验。 | B · [S09 · 多组数据验 SQL](https://aclanthology.org/2020.emnlp-main.29/)、[S07 · SQL 聚合函数](https://sqlite.org/lang_aggfunc.html) |

## 语言与表达

| 篇目与序号 | 建议 | 首次估时 | 可以核对的结果 | 依据与原文 |
| --- | --- | ---: | --- | --- |
| [写作与改稿](../articles/writing.md) · 1 | 先给 AI 一份事实清单，再要初稿 | 15 分钟 | 拿到一份可比较的草稿，并记录从准备到可以发送的总时间。与同类旧稿对照，看看节省的起草时间有没有被审核吃掉。 | B · [S16 · AI 辅助职业写作](https://pubmed.ncbi.nlm.nih.gov/37440646/) |
| [写作与改稿](../articles/writing.md) · 2 | 发出前，单独读一遍承诺 | 10 分钟 | 能查出“预计”变成“保证”、“内部验收”变成“客户交付”这样的改动。最终版本里每项承诺都找得到授权它的人或原话。 | C · [S18 · 把读者要做的事说清](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/right-tone/) |
| [写作与改稿](../articles/writing.md) · 3 | 需要有个人判断时，先写一段异议 | 20 分钟 | 留下一个可追问的独有细节和一条愿意承担的判断。如果删掉你的材料文章毫无变化，就知道该补采访还是改观点。 | B · [S17 · 创意与作品相似性](https://pubmed.ncbi.nlm.nih.gov/38996021/) |
| [英语沟通](../articles/english.md) · 1 | 背熟三种能把问题问窄的句子 | 15 分钟 | 在没听清时能说 “Could you say the last part again?”，听懂单词但不确定含义时能给出两种选项。对方的回答能真正缩小范围。 | A · [S13 · 听不懂时的追问](https://rm.coe.int/cefr-companion-vol-ume-with-new-descriptors-2018/1680787989#page=102) |
| [英语沟通](../articles/english.md) · 2 | 只纠正一个会改变意思的错误 | 20 分钟 | 能听出 “by Friday” 与 “on Friday” 给出的时间约束不同，接到提示后自己修正原句，并在换一个日期时再说对。 | B · [S15 · 口语纠错与学习](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/oral-feedback-in-classroom-sla/4999EE1C8379B2BF026B148EAF373CA1) |
| [英语沟通](../articles/english.md) · 3 | 把背稿的最后一轮换成意外追问 | 25 分钟 | 碰到超出权限的变更时，能用自己的话说明可交付的部分和待确认的部分，给出下次答复时间。 | B · [S14 · 即席回应听众](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4#page=65)、[S13 · 听不懂时的追问](https://rm.coe.int/cefr-companion-vol-ume-with-new-descriptors-2018/1680787989#page=102) |
| [公开演讲](../articles/speaking.md) · 1 | 回看时只挑一个听众听不懂的地方 | 20 分钟 | 留下可以前后对比的两段声音。检查第二遍是否更早交代结论，是否把“很多”“明显”换成能复述的对象和数字。 | B · [S19 · 录像反馈与演讲](https://bearworks.missouristate.edu/articles-coal/349/) |
| [公开演讲](../articles/speaking.md) · 2 | 为最容易被追问的数字准备一句出处 | 15 分钟 | 有人打断时可以停在当前页直接答出“30% 跟谁比”。如果对方其实问同比，你能立刻说明只有环比数据。 | C · [S20 · 处理听众提问](https://www.niu.edu/presentations/questions/index.shtml) |
| [公开演讲](../articles/speaking.md) · 3 | 练习一次有下文的“不知道” | 10 分钟 | 区分现在能答的部分和需要补查的部分。结束时双方知道谁去查、查哪张表、什么时候在哪个渠道回复。 | B · [S20 · 处理听众提问](https://www.niu.edu/presentations/questions/index.shtml) |

## 学习与研究

| 篇目与序号 | 建议 | 首次估时 | 可以核对的结果 | 依据与原文 |
| --- | --- | ---: | --- | --- |
| [文献检索](../articles/search.md) · 1 | 先写一句什么样的研究才算答题 | 10 分钟 | 把“AI 有用吗”缩小为“学生停止使用 AI 后，独立考试成绩和对照组相比怎样”。可以当场排除只测满意度或教师备课用时的文章。 | B · [S29 · 拆分检索概念](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-04) |
| [文献检索](../articles/search.md) · 2 | 分两次查一条关键引文 | 15 分钟 | 分别标出“书目存在”和“原文支持”。如果只读到了摘要，就只保留摘要明确说出的内容，把其他细节标成待核。 | B · [S28 · 看似真实的虚构书目](https://pubmed.ncbi.nlm.nih.gov/37679503/)、[S27 · 摘要扩大结论范围](https://pubmed.ncbi.nlm.nih.gov/40309181/) |
| [文献检索](../articles/search.md) · 3 | 给会更新的结论留一行检索日志 | 10 分钟 | 同事下个月可以重做同一检索，并看出哪些是新增研究、哪些只是换了筛选口径。 | B · [S30 · 可重做的检索记录](https://pubmed.ncbi.nlm.nih.gov/34285662/) |
| [论文精读](../articles/papers.md) · 1 | 在摘要旁补一行适用范围 | 15 分钟 | 把“AI 比课堂好”收窄为可核对的课程、任务、对照与测量时点。把原文没交代的条件直接写成未知。 | B · [S27 · 摘要扩大结论范围](https://pubmed.ncbi.nlm.nih.gov/40309181/)、[S26 · 专门设计的物理辅导](https://pubmed.ncbi.nlm.nih.gov/40537565/) |
| [论文精读](../articles/papers.md) · 2 | 把练习成绩和撤掉工具后的成绩分开抄 | 20 分钟 | 能说清楚学生在哪个阶段可以用帮助、哪个阶段必须独立作答，从而发现同一工具对两项结果可能方向不同。 | A · [S25 · 撤掉 AI 后的数学测验](https://pubmed.ncbi.nlm.nih.gov/40560616/) |
| [论文精读](../articles/papers.md) · 3 | 要花一笔钱，再找一篇可能推翻它的研究 | 40 分钟 | 得到一条能用在试点里的验收条件。例如工具停用一周后，让新人完成同难度的陌生工单，与未用者比较。 | C · [S26 · 专门设计的物理辅导](https://pubmed.ncbi.nlm.nih.gov/40537565/)、[S25 · 撤掉 AI 后的数学测验](https://pubmed.ncbi.nlm.nih.gov/40560616/) |
| [数学建模](../articles/modeling.md) · 1 | 给“快一点”写上起止点和单位 | 15 分钟 | 区分每小时完成多少人、每人等几分钟和超过十分钟的人数占比。能指出每个目标分别需要记录哪些时刻。 | B · [S31 · 先说模型要支持什么决定](https://standards.nasa.gov/standard/nasa/nasa-std-7009) |
| [数学建模](../articles/modeling.md) · 2 | 用两个极端到达顺序验总量模型 | 20 分钟 | 用同样的平均服务能力算出两种不同的最长等待时间。能明确说明总量指标不能保证等待上限，并区分在办与排队。 | A · [S32 · 用累计曲线数系统里的人](https://web.mit.edu/1.041/spring2023/lectures/L3-cumulative-diagram-2023sp-v1.1.pdf#page=6) |
| [数学建模](../articles/modeling.md) · 3 | 把最后一天留作一次独立核验 | 45 分钟 | 看到模型会在哪个时段低估等待。若最差时段正好是排班要处理的高峰，就不能只展示全天平均误差。 | C · [S31 · 先说模型要支持什么决定](https://standards.nasa.gov/standard/nasa/nasa-std-7009) |
| [做学习笔记](../articles/notes.md) · 1 | 合上材料，先答一个问题再看原文 | 10 分钟 | 看到一个具体缺口，例如记得要算平均值，却忘了人数不同要加权。下一轮可以只补这一处。 | A · [S23 · 课堂小测的平均效果](https://pubmed.ncbi.nlm.nih.gov/33683913/) |
| [做学习笔记](../articles/notes.md) · 2 | 过两天，换一道题再答 | 12 分钟 | 区分记住那道例题和换一个条件仍然会用。把错因标成记不住、套错规则或不会解释，再决定是否复习。 | B · [S24 · 马上再读和延迟回忆](https://pubmed.ncbi.nlm.nih.gov/16507066/)、[S23 · 课堂小测的平均效果](https://pubmed.ncbi.nlm.nih.gov/33683913/) |
| [做学习笔记](../articles/notes.md) · 3 | 给笔记设一条删除规则 | 15 分钟 | 每项需要记住的内容都有一道可以回答的问题。剩下的材料保留题名、关键词和入口，少维护一套不断过期的副本。 | C · [S23 · 课堂小测的平均效果](https://pubmed.ncbi.nlm.nih.gov/33683913/) |

## 设计与创作

| 篇目与序号 | 建议 | 首次估时 | 可以核对的结果 | 依据与原文 |
| --- | --- | ---: | --- | --- |
| [PPT 制作](../articles/slides.md) · 1 | 把目录式标题改成可质疑的判断 | 15 分钟 | 只把三条标题发给同事，他能说出目前的问题、依据和要决定的事。缺证据的标题会在这一步暴露。 | B · [S21 · 结论与证据放在同一页](https://writing.engr.psu.edu/ae_comprehension.pdf#page=1) |
| [PPT 制作](../articles/slides.md) · 2 | 让关键图离开颜色也能读 | 10 分钟 | 不靠“红色那条”“右上角那个”也能认出对象、单位和时期，使用辅助技术的读者可以按预期顺序读取内容。 | A · [S22 · 幻灯片可访问性](https://support.microsoft.com/zh-cn/accessibility/powerpoint/make-your-powerpoint-presentations-accessible-to-people-with-disabilities) |
| [PPT 制作](../articles/slides.md) · 3 | 用一次无讲解阅读决定还要不要美化 | 15 分钟 | 如果对方能说出建议、最重要的反例和需要他做的决定，先停在这里。说不出时，下一轮只改那一处。 | C · [S21 · 结论与证据放在同一页](https://writing.engr.psu.edu/ae_comprehension.pdf#page=1) |
| [数据可视化](../articles/charts.md) · 1 | 画柱子前先检查零在哪里 | 5 分钟 | 一眼发现“数值差一点、柱长差几倍”的情况。把起点改回零，柱长比例会和正数的数值比例一致。 | A · [S33 · 条形图的零基线](https://analysisfunction.civilservice.gov.uk/support/communicating-analysis/introduction-to-data-visualisation-e-learning/module-5-bar-charts/) |
| [数据可视化](../articles/charts.md) · 2 | 要读出细小差异，就把差值写在图上 | 15 分钟 | 既能保留变化方向，又让读者直接看到“增加 4 个百分点”。读者不必用眼睛估两根柱子的长度。 | B · [S34 · 截断轴与主观差距](https://arxiv.org/abs/1907.02035)、[S11 · 百分比与百分点](https://www.stats.gov.cn/zs/tjws/tjbk/202301/t20230101_1912934.html) |
| [数据可视化](../articles/charts.md) · 3 | 把“看出多大”和“要不要行动”分开问 | 20 分钟 | 发现究竟是图让人读错数，还是大家读对了数却对行动门槛意见不同。前者改图，后者要补背景和决策标准。 | C · [S34 · 截断轴与主观差距](https://arxiv.org/abs/1907.02035)、[S35 · 给图加上背景之后](https://pubmed.ncbi.nlm.nih.gov/35704592/) |
| [视频剪辑](../articles/video.md) · 1 | 剪短以前，先找出不能剪掉的词 | 15 分钟 | 能把“如果设备到齐，七月可试产”与“七月供货”分开。若压缩后保不住条件，可以改选一段连续原声。 | B · [S36 · 剪辑引语的边界](https://www.ap.org/about/news-values-and-principles/telling-the-story/) |
| [视频剪辑](../articles/video.md) · 2 | 专门听一遍数字、否定和人名 | 10 分钟 | 把“十五”与“五十”、“没有”与“有”逐一对准。为理解内容所必需的画外声音也能在静音时被识别。 | A · [S37 · 自动字幕需要复核](https://www.w3.org/WAI/media/av/captions/) |
| [视频剪辑](../articles/video.md) · 3 | 要交给别人改，就留下回到原片的路 | 20 分钟 | 收到“这句有没有下文”的反馈时，接手者能从时间码调回原片复核，无需翻遍素材。 | C · [S36 · 剪辑引语的边界](https://www.ap.org/about/news-values-and-principles/telling-the-story/) |
| [图片抠图](../articles/cutout.md) · 1 | 先换黑、白和实际背景各看一遍 | 5 分钟 | 浅色残边在深底显露，暗色污染在浅底显露。可以标出问题究竟在杯把、发丝还是投影上。 | A · [S38 · 在不同底色上检查选区](https://helpx.adobe.com/cn/photoshop/desktop/make-selections/refine-modify-selections/refine-your-selection-and-mask.html) |
| [图片抠图](../articles/cutout.md) · 2 | 只在蒙版上修，保住原始像素 | 20 分钟 | 遮掉多余背景后还能找回误删的边缘。能解释为什么黑色隐藏、白色恢复，灰色可用于半透明过渡。 | A · [S39 · 怎样把误删的细节找回来](https://helpx.adobe.com/cn/photoshop/using/editing-layer-masks.html) |
| [图片抠图](../articles/cutout.md) · 3 | 按交付尺寸决定是否继续精修 | 10 分钟 | 把“边缘不够完美”换成明确返工项，例如只修首页深色横幅上的白边。其余版本可以先交。 | C · [S38 · 在不同底色上检查选区](https://helpx.adobe.com/cn/photoshop/desktop/make-selections/refine-modify-selections/refine-your-selection-and-mask.html)、[S39 · 怎样把误删的细节找回来](https://helpx.adobe.com/cn/photoshop/using/editing-layer-masks.html) |

## 职场协作

| 篇目与序号 | 建议 | 首次估时 | 可以核对的结果 | 依据与原文 |
| --- | --- | ---: | --- | --- |
| [会议纪要](../articles/minutes.md) · 1 | 找最后一次确认，保留“如果” | 10 分钟 | 把已决定、待核实和被否决的方案分开。行动项能指回支持它的原话，避免把“评审日”抄成“上线日”。 | B · [S43 · 会议回顾的输入限制](https://support.microsoft.com/zh-cn/teams/meetings/recap-microsoft-teams-personal-use)、[S42 · 会议摘要会错在哪](https://aclanthology.org/2025.coling-main.143/) |
| [会议纪要](../articles/minutes.md) · 2 | 拿原议程反查一次遗漏 | 10 分钟 | 给每个议题标出已决、延期、未讨论或待确认。这样即使 AI 漏掉一整个议题，也有另一份清单提醒你回查。 | B · [S42 · 会议摘要会错在哪](https://aclanthology.org/2025.coling-main.143/) |
| [会议纪要](../articles/minutes.md) · 3 | 让行动项可以被当事人否认或确认 | 5 分钟 | 一条行动可以直接交给负责人核对。会上没定期限就写“日期待定”，没有人认领就写“待分配”，避免捏造承诺。 | B · [S44 · 纪要里的行动和责任人](https://www.west-dunbarton.gov.uk/housing/council-housing/tenant-participation/tenants-residents-groups/taking-a-minute-of-your-meeting) |
| [写提示词](../articles/prompting.md) · 1 | 用一对相似输入写清边界 | 15 分钟 | “申请退款”和“已退未到账”得到不同动作。以后换一句提示，至少能检查这条分界是否还在。 | B · [S41 · 从真实失败里挑测试题](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) |
| [写提示词](../articles/prompting.md) · 2 | 只调换示例顺序，看看结论稳不稳 | 20 分钟 | 发现看似有效的提示是否会因例子位置变化而翻转。分类一旦发生变化，就有理由保留人工检查。 | A · [S40 · 示例顺序会改变输出](https://aclanthology.org/2022.acl-long.556/) |
| [写提示词](../articles/prompting.md) · 3 | 把严重错误单列，再比较总分 | 30 分钟 | 保留一份能解释换不换版本的表。只要新版新增了不该自动结案的记录，就先暂停替换，核对这条失败。 | C · [S41 · 从真实失败里挑测试题](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) |
| [需求沟通](../articles/brief.md) · 1 | 请对方回放最近一次遇到麻烦的过程 | 15 分钟 | 得到一句带时点和后续动作的需求，例如“每天下午三点，我要找出还需电话提醒的申请人”。可以据此判断实时刷新有没有用。 | B · [S45 · 追问一次真实经历](https://www.gov.uk/service-manual/user-research/using-in-depth-interviews) |
| [需求沟通](../articles/brief.md) · 2 | 先手工交付一次最小结果 | 20 分钟 | 分辨哪些字段会改变行动。若对方必须回旧系统查延期状态，就知道下一版应补哪一列。 | B · [S46 · 在开发前试用原型](https://www.gov.uk/service-manual/design/making-prototypes) |
| [需求沟通](../articles/brief.md) · 3 | 给需求补一条不应该发生的结果 | 15 分钟 | 留下能用于验收的正反两例。例如逾期未交者出现，已获批延期且期限未到者不出现。后续换成任意实现都能复查。 | C · [S47 · 写下验收条件](https://www.gov.uk/service-manual/agile-delivery/writing-user-stories) |
