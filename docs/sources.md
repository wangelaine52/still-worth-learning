# 原始来源与局限

[返回目录](../README.md) · [逐条核对建议](ideas.md) · [分级方法](method.md)

共 47 份资料。用文章中的 S 编号检索。每份资料只计一次，作者另写的实验说明、同一论文的公开稿与 DOI 不重复计数。部分论文只使用公开摘要。目录按引用编号排列，不按证据强弱排序。

## S01　Python 逻辑值

**官方文档**　Python Software Foundation · Python 3

[Built-in Types • Truth Value Testing](https://docs.python.org/zh-cn/3/library/stdtypes.html#truth-value-testing)

**原文位置**　内置类型 · 逻辑值检测

**支持的范围**　数字 0、None 和空容器在条件判断中都为假。只排除 None 需要更窄的判断条件。

**局限**　只说明语言行为，业务上哪些值要保留，得看数据定义。

用在 [Python 编程](../articles/python.md)

## S02　Python 单元测试

**官方文档**　Python Software Foundation · Python 3

[unittest — 单元测试框架](https://docs.python.org/zh-cn/3/library/unittest.html)

**原文位置**　基础示例里用 assertEqual 比较实际值与预期值的段落

**支持的范围**　用固定输入和预期输出写断言，可以在改动后重复运行同一组检查。

**局限**　测试覆盖的情形有限。预期结果如果一开始就写错，全部通过也没用。

用在 [Python 编程](../articles/python.md)

## S03　新手学库实验

**研究预印本**　Shen 与 Tamkin · arXiv，2026

[How AI Impacts Skill Formation](https://arxiv.org/abs/2601.20245) · [DOI 10.48550/arXiv.2601.20245](https://doi.org/10.48550/arXiv.2601.20245) · [作者说明](https://www.anthropic.com/research/AI-assistance-coding-skills)

**原文位置**　研究设计与测验结果 · Trio 编程任务

**支持的范围**　研究团队招募 52 名有 Python 经验、没用过 Trio 的工程师。手写组在随后的测验中平均得分率约为 67%，AI 组约为 50%，调试题差距尤其明显。两组任务耗时差异未达统计显著。

**局限**　一次短时实验，比较的是学习陌生库后的测验。不能把 17 个百分点当作长期能力损失，也没单独验证本指南的练习时长。

用在 [Python 编程](../articles/python.md)

## S04　可复查的工作流

**方法指南**　Wilson 等 · PLOS Computational Biology，2017

[Good enough practices in scientific computing](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1005510) · [DOI 10.1371/journal.pcbi.1005510](https://doi.org/10.1371/journal.pcbi.1005510)

**原文位置**　Data management、Software 与 Project organization

**支持的范围**　保留原始数据，记录加工步骤，把重复操作写成可重跑的脚本，并组织好输入与输出。

**局限**　面向科研计算的实践建议，没有测量你这张周报能省多少时间。

用在 [Excel 公式](../articles/excel.md)、[Python 编程](../articles/python.md)

## S05　SUMIF

**官方文档**　Microsoft Support · Excel

[SUMIF 函数](https://support.microsoft.com/zh-cn/excel/functions/sumif-function)

**原文位置**　语法及关于 sum_range 大小和形状的说明

**支持的范围**　条件区域和求和区域承担不同职责。两者的大小和形状应一致。即使宽高不符，Excel 仍可能从指定起点按条件区的形状进行计算。

**局限**　文档解释函数行为，无法决定一笔退款应该记在哪个月。

用在 [Excel 公式](../articles/excel.md)

## S06　结构化引用

**官方文档**　Microsoft Support · Excel

[对 Excel 表格使用结构化引用](https://support.microsoft.com/zh-cn/excel/using-structured-references-with-excel-tables)

**原文位置**　向表中添加或删除列和行

**支持的范围**　Excel 表中的结构化引用会随表内数据行增删而调整。

**局限**　适用于已经建成 Excel 表且记录确实写入表内的情况。普通固定区域和写到表外的数据不在此列。

用在 [Excel 公式](../articles/excel.md)

## S07　SQL 聚合函数

**官方文档**　SQLite · SQL Language

[Built-in Aggregate Functions](https://sqlite.org/lang_aggfunc.html)

**原文位置**　count(X)、count(*) 与 DISTINCT

**支持的范围**　COUNT(*) 数行，COUNT(X) 数非空值，COUNT(DISTINCT X) 对非空值去重后再数。

**局限**　这里只保证 SQLite 的函数语义。两个人共用一个编号时，去重后的数并不代表真实人数。

用在 [SQL 查询](../articles/sql.md)

## S08　SQL 表连接

**官方文档**　SQLite · SQL Language

[SELECT](https://www.sqlite.org/lang_select.html)

**原文位置**　SELECT · FROM 与 WHERE 的处理顺序

**支持的范围**　连接会组合符合条件的行。左连接在没有匹配时补空值，随后的 WHERE 过滤仍可能移除这些行。

**局限**　能追溯行数变化，不能决定哪张表是业务上的权威记录。

用在 [SQL 查询](../articles/sql.md)

## S09　多组数据验 SQL

**同行评审研究**　Zhong、Yu 与 Klein · EMNLP，2020

[Semantic Evaluation for Text-to-SQL with Distilled Test Suites](https://aclanthology.org/2020.emnlp-main.29/) · [DOI 10.18653/v1/2020.emnlp-main.29](https://doi.org/10.18653/v1/2020.emnlp-main.29)

**原文位置**　摘要与测试库构造方法

**支持的范围**　研究在多份测试数据库上比较预测查询与参考查询的执行结果，用不同输入暴露只在单一数据库上碰巧答对的查询。

**局限**　研究对象是文本生成 SQL 的评测。个人准备三张小表属于简化迁移，没有相同的覆盖率保证。

用在 [SQL 查询](../articles/sql.md)

## S10　加权平均

**技术参考**　NIST · Dataplot

[Statistics LET Subcommands • Weighted Mean](https://itl.nist.gov/div898/software/dataplot/refman2/ch2/weigmean.pdf#page=1)

**原文位置**　Weighted mean · 第 1 页公式

**支持的范围**　用每组样本数给组均值加权，总和除以总样本数，即得个体层面平均值。

**局限**　只适用于目标和权重匹配的情况。单纯按人数加权无法消除抽样偏差。

用在 [统计思维](../articles/stats.md)

## S11　百分比与百分点

**统计科普**　国家统计局 · 统计百科，2023

[“百分数”与“百分点”](https://www.stats.gov.cn/zs/tjws/tjbk/202301/t20230101_1912934.html)

**原文位置**　关于百分数的用法以及第一产业比重变化的算例

**支持的范围**　百分点用来说明两个百分数相差多少。计算相对增减百分比时，需要以原来的水平为基数。

**局限**　写法不能代替统计推断。分母很小或起始值为零时尤其要展示原始数。

用在 [统计思维](../articles/stats.md)、[数据可视化](../articles/charts.md)

## S12　表里的一行

**官方文档**　Microsoft Learn · Power BI

[了解星型架构及其对 Power BI 的重要性](https://learn.microsoft.com/zh-cn/power-bi/guidance/star-schema)

**原文位置**　事实数据表的粒度定义与一致性建议

**支持的范围**　建议同一事实表的数据保持一致粒度。销售订单、订单明细、一个客户分别属于不同的观察单位。

**局限**　来自数据建模指南。是否按客户、订单还是商品行计算仍是业务选择。

用在 [统计思维](../articles/stats.md)、[SQL 查询](../articles/sql.md)

## S13　听不懂时的追问

**能力框架**　欧洲委员会 · CEFR 增补卷，2018

[Common European Framework of Reference for Languages: Companion Volume with New Descriptors](https://rm.coe.int/cefr-companion-vol-ume-with-new-descriptors-2018/1680787989#page=102)

**原文位置**　Asking for clarification，印刷页 102，B2 描述

**支持的范围**　能力描述包含请求对方解释、澄清有歧义的地方，以及通过追问核实自己是否理解了对方的意思。

**局限**　量表能帮助定义练习目标，不能说明哪句英语最有效，也不要求读者先达到 B2。

用在 [英语沟通](../articles/english.md)

## S14　即席回应听众

**能力框架**　欧洲委员会 · CEFR 增补卷，2020

[Common European Framework of Reference for Languages: Companion Volume](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4#page=65)

**原文位置**　Addressing audiences，印刷页 65

**支持的范围**　把按准备好的内容发言和临场应对听众追问分别描述。B2 的一项表现是能以一定的流畅性和自发性接住一连串追问。

**局限**　描述的是能做什么，没有给出训练到这一水平所需的小时数。

用在 [英语沟通](../articles/english.md)

## S15　口语纠错与学习

**元分析**　Lyster 与 Saito · Studies in Second Language Acquisition，2010

[Oral Feedback in Classroom SLA: A Meta-Analysis](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/oral-feedback-in-classroom-sla/4999EE1C8379B2BF026B148EAF373CA1) · [DOI 10.1017/s0272263109990520](https://doi.org/10.1017/s0272263109990520)

**原文位置**　摘要，课堂研究的纳入范围与整体效果

**支持的范围**　综合 15 项课堂研究，涉及 827 名学习者。口头纠错对目标语言的学习有显著且持续的作用。提示学生自己修正的效果总体上大于直接重述正确说法。

**局限**　研究在语言课堂中进行，纠错者和测量方式会影响结果。不能直接推出任意语音机器人都能提供同等质量的反馈。

用在 [英语沟通](../articles/english.md)

## S16　AI 辅助职业写作

**随机实验**　Noy 与 Zhang · Science，2023

[Experimental evidence on the productivity effects of generative artificial intelligence](https://pubmed.ncbi.nlm.nih.gov/37440646/) · [DOI 10.1126/science.adh2586](https://doi.org/10.1126/science.adh2586)

**原文位置**　摘要，任务耗时与独立评分

**支持的范围**　453 名受过大学教育的专业人士参加了职业写作实验。分配到 ChatGPT 条件后，任务平均耗时下降约 40%，产出质量评分提高约 18%。

**局限**　测的是指定写作任务的当次表现。质量评分的相对变化不等于正确率，也不能代表包含取材、审批和返工的全部工作时间。

用在 [写作与改稿](../articles/writing.md)、[文献检索](../articles/search.md)

## S17　创意与作品相似性

**随机实验**　Doshi 与 Hauser · Science Advances，2024

[Generative AI enhances individual creativity but reduces the collective diversity of novel content](https://pubmed.ncbi.nlm.nih.gov/38996021/) · [DOI 10.1126/sciadv.adn5290](https://doi.org/10.1126/sciadv.adn5290)

**原文位置**　摘要，短篇故事的评价与作品间相似度

**支持的范围**　获得 AI 故事点子的参与者，作品的创意评价有所提高，原本创意表现较弱的人获益更明显。与此同时，不同作者的作品彼此更相似。

**局限**　研究的是短篇故事。有观点的商业文章是否也趋同、先自己写一段能否改变结果，都没有直接测试。

用在 [写作与改稿](../articles/writing.md)

## S18　把读者要做的事说清

**写作指南**　英国政府 · GOV.UK 内容设计指南

[Use the right tone](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/right-tone/)

**原文位置**　Use the right tone，直接称呼读者与主动语态

**支持的范围**　建议按读者需要选择语气，用直白、具体的词和主动表达写出谁要做什么。

**局限**　属于公共服务写作规范，没有量化某种邮件模板能让人少追问几次。

用在 [写作与改稿](../articles/writing.md)

## S19　录像反馈与演讲

**元分析**　Bourhis 与 Allen · Communication Research Reports，1998

[The role of videotaped feedback in the instruction of public speaking: A quantitative synthesis of published empirical research](https://bearworks.missouristate.edu/articles-coal/349/) · [DOI 10.1080/08824099809362121](https://doi.org/10.1080/08824099809362121)

**原文位置**　摘要，公开发表研究的综合结果

**支持的范围**　汇总 12 项公开发表的演讲教学研究，使用录像反馈与演讲内容和技能表现改善有关。

**局限**　研究年代较早，多来自教学场合。录像往往伴随指导，单独对着手机练一遍的收益不能从中剥离。

用在 [公开演讲](../articles/speaking.md)

## S20　处理听众提问

**教学指南**　Northern Illinois University · Effective Presentations

[Handling Questions and Answers](https://www.niu.edu/presentations/questions/index.shtml)

**原文位置**　Handling Questions and Answers，复述问题及不知道答案时的处理

**支持的范围**　建议先确认问题，必要时转述给全场。没有把握时承认暂时不知道，并在事后补上答案。

**局限**　是教学建议，未提供不同答问流程的效果比较。

用在 [公开演讲](../articles/speaking.md)

## S21　结论与证据放在同一页

**对照研究**　Garner 与 Alley · International Journal of Engineering Education，2013

[How the Design of Presentation Slides Affects Audience Comprehension: A Case for the Assertion-Evidence Approach](https://writing.engr.psu.edu/ae_comprehension.pdf#page=1)

**原文位置**　第 29 卷第 6 期，1564–1579 页，研究设计与结果

**支持的范围**　110 名工程专业学生观看不同版本的技术演示。采用一组以主张和视觉证据为核心的设计原则时，学生理解更好，误解更少，报告的认知负荷更低。

**局限**　一次改变了多项设计，不能把全部差异归给标题。测量的是技术内容理解，不能推断商业提案会更容易获批。

用在 [PPT 制作](../articles/slides.md)

## S22　幻灯片可访问性

**官方文档**　Microsoft 支持 · PowerPoint

[使 PowerPoint 演示文稿便于残疾人士访问](https://support.microsoft.com/zh-cn/accessibility/powerpoint/make-your-powerpoint-presentations-accessible-to-people-with-disabilities)

**原文位置**　幻灯片标题、阅读顺序、颜色对比度相关各节

**支持的范围**　逐页给出唯一标题，检查阅读顺序和文字对比度，避免仅用颜色传达含义。页面还列出 PowerPoint 的相关检查工具。

**局限**　检查器只能发现部分问题。通过检查不保证听众能从会议室最后一排看清字号，也不保证理解正确。

用在 [PPT 制作](../articles/slides.md)

## S23　课堂小测的平均效果

**系统综述与元分析**　Yang 等 · Psychological Bulletin，2021

[Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review.](https://pubmed.ncbi.nlm.nih.gov/33683913/) · [DOI 10.1037/bul0000309](https://doi.org/10.1037/bul0000309)

**原文位置**　摘要，纳入研究数、合并效应及调节因素

**支持的范围**　汇总 222 项独立研究、48,478 名学生的课堂数据，测验对学习成绩的平均效应量为 Hedges’ g = 0.499，约半个标准差。反馈、次数和测验形式等都会影响结果。

**局限**　0.499 是标准化差异，不能读成分数提高 49.9%。这也没有测量个人笔记软件或复习模板的效果。

用在 [做学习笔记](../articles/notes.md)

## S24　马上再读和延迟回忆

**对照实验**　Roediger 与 Karpicke · Psychological Science，2006

[Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention](https://pubmed.ncbi.nlm.nih.gov/16507066/) · [DOI 10.1111/j.1467-9280.2006.01693.x](https://doi.org/10.1111/j.1467-9280.2006.01693.x)

**原文位置**　摘要，两项实验中的 5 分钟、2 天与 1 周后测

**支持的范围**　学生学习短文后，反复阅读在 5 分钟后的测验上占优。延迟到 2 天或 1 周，练过回忆的组保留得更好。

**局限**　比较的是特定短文和测验安排，不能把其中一个时间间隔当成普遍最优的复习周期。

用在 [做学习笔记](../articles/notes.md)

## S25　撤掉 AI 后的数学测验

**现场实验**　Bastani 等 · PNAS，2025

[Generative AI without guardrails can harm learning: Evidence from high school mathematics](https://pubmed.ncbi.nlm.nih.gov/40560616/) · [DOI 10.1073/pnas.2422633122](https://doi.org/10.1073/pnas.2422633122)

**原文位置**　摘要与结果，练习期表现和独立考试分列

**支持的范围**　近千名高中生参加数学学习实验。使用通用对话式帮助的一组在练习时做得更好，撤掉工具后成绩却比对照组低约 17%。加入教学引导限制的版本大幅缓解了这一下降。

**局限**　17% 是该实验的相对差异。研究对象、数学任务和两种工具的设计都很具体，不能推广成所有 AI 辅导对所有人的效果。

用在 [论文精读](../articles/papers.md)

## S26　专门设计的物理辅导

**随机对照实验**　Kestin 等 · Scientific Reports，2025

[AI tutoring outperforms in-class active learning: an RCT introducing a novel research-based design in an authentic educational setting](https://pubmed.ncbi.nlm.nih.gov/40537565/) · [DOI 10.1038/s41598-025-97652-6](https://doi.org/10.1038/s41598-025-97652-6)

**原文位置**　摘要与方法，大学物理课程中的两节课

**支持的范围**　在大学物理课程中，研究者为课程内容专门制作 AI 辅导工具。与课堂主动学习环节相比，学生在对应课后测验中学得更多，所用时间更少。

**局限**　测试了两节课中的特定设计，不能证明通用聊天工具可以长期替代教师。它和高中数学实验的场景、工具、指标都不同。

用在 [论文精读](../articles/papers.md)

## S27　摘要扩大结论范围

**实证评估**　Peters 与 Chin-Yee · Royal Society Open Science，2025

[Generalization bias in large language model summarization of scientific research](https://pubmed.ncbi.nlm.nih.gov/40309181/) · [DOI 10.1098/rsos.241776](https://doi.org/10.1098/rsos.241776)

**原文位置**　摘要，模型数、摘要数与概括范围的比较

**支持的范围**　研究比较了 10 个大语言模型生成的 4,900 份科研摘要，发现部分模型在概括研究时会把结论扩展到原文没有覆盖的人群或情境。

**局限**　研究测的是概括范围，不能把结果解释成整篇摘要全错，也不能用作后来模型的固定错误率。

用在 [文献检索](../articles/search.md)、[论文精读](../articles/papers.md)

## S28　看似真实的虚构书目

**实证评估**　Walters 与 Wilder · Scientific Reports，2023

[Fabrication and errors in the bibliographic citations generated by ChatGPT](https://pubmed.ncbi.nlm.nih.gov/37679503/) · [DOI 10.1038/s41598-023-41032-5](https://doi.org/10.1038/s41598-023-41032-5)

**原文位置**　摘要，42 个主题、84 篇生成文本中的 636 条引文

**支持的范围**　实验中，GPT-3.5 生成的书目有 55% 属于虚构，GPT-4 的相应比例是 18%。真实存在的文献也可能被写错题名、作者或其他书目信息。

**局限**　这是旧版模型在该实验提示和环境中的数据。不能用它预测今天带搜索功能的工具，且查到文献只解决“是否存在”。

用在 [文献检索](../articles/search.md)

## S29　拆分检索概念

**方法手册**　Cochrane Handbook · 第 4 章

[Cochrane Handbook for Systematic Reviews of Interventions, Chapter 4: Searching for and selecting studies](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-04)

**原文位置**　Searching for and selecting studies，检索策略设计与布尔运算

**支持的范围**　把核心概念拆开，在一个概念内用 OR 连接近义词，在不同概念间用 AND 组合。不同数据库的字段与语法需要分别适配。

**局限**　手册面向系统综述。一般查资料不必执行所有流程，关键词变多也可能增加无关结果。

用在 [文献检索](../articles/search.md)

## S30　可重做的检索记录

**报告规范**　Rethlefsen 等 · Systematic Reviews，2021

[PRISMA-S: an extension to the PRISMA Statement for Reporting Literature Searches in Systematic Reviews](https://pubmed.ncbi.nlm.nih.gov/34285662/) · [DOI 10.1186/s13643-020-01542-z](https://doi.org/10.1186/s13643-020-01542-z)

**原文位置**　PRISMA-S 16 项清单中的平台、完整检索式、检索日期

**支持的范围**　规范要求记录信息源、检索平台、完整检索策略、日期等细节，使后来者知道文献是怎样找来的。

**局限**　记录完整不等于检索全面。普通工作只写几个字段是本文为降低成本作的取舍，不代表已符合整套规范。

用在 [文献检索](../articles/search.md)

## S31　先说模型要支持什么决定

**技术标准**　NASA · NASA-STD-7009B，2024

[Standard for Models and Simulations](https://standards.nasa.gov/standard/nasa/nasa-std-7009)

**原文位置**　适用目的、验收准则、验证与确认、敏感性分析相关条款

**支持的范围**　该标准要求在模型与仿真的使用中明确预期用途，给出可接受性标准，并从验证、确认、不确定性等角度评价可信度。

**局限**　用于工程模型的技术标准。这里借用的是审查思路，文中的简化示例没有经过 NASA 认证。

用在 [数学建模](../articles/modeling.md)

## S32　用累计曲线数系统里的人

**课程讲义**　MIT · 1.041，2023 春季

[1.041 Transportation: Foundations and Methods — Lecture 3, Cumulative diagrams](https://web.mit.edu/1.041/spring2023/lectures/L3-cumulative-diagram-2023sp-v1.1.pdf#page=6)

**原文位置**　Lecture 3，Cumulative diagrams，第 6 页

**支持的范围**　同一时刻，累计进入量与累计离开量的垂直差表示系统内的积存量。初始已有的人也要计入。

**局限**　若离开指办完离开，差值包含正在服务的人。只数排队等待的人还要减去已在服务的人，单个时点也不能给出每个人的等候时长。

用在 [数学建模](../articles/modeling.md)

## S33　条形图的零基线

**制图指南**　英国政府 · Analysis Function

[Introduction to data visualisation — Module 5: Bar charts](https://analysisfunction.civilservice.gov.uk/support/communicating-analysis/introduction-to-data-visualisation-e-learning/module-5-bar-charts/)

**原文位置**　Module 5: Bar charts，关于数轴起点的说明

**支持的范围**　条形图以条的长度编码数值，数轴应从零开始。若需要看清很小的差异，可以考虑换一种图形。

**局限**　这条规范针对长度编码，不能机械地要求所有折线图都从零开始。

用在 [数据可视化](../articles/charts.md)

## S34　截断轴与主观差距

**感知实验**　Correll、Bertini 与 Franconeri · CHI，2020

[Truncating the Y-Axis: Threat or Menace?](https://arxiv.org/abs/1907.02035) · [DOI 10.1145/3313831.3376222](https://doi.org/10.1145/3313831.3376222)

**原文位置**　摘要与实验，感知到的效应大小，链接为作者公开稿

**支持的范围**　实验中，截断纵轴会改变读者对差异大小的主观感受。有些明确标记截断的做法也没有完全消除这种影响。

**局限**　感知到的差距和最后的态度是不同的结果变量。这里没有证明读者必然会做出某个决定。

用在 [数据可视化](../articles/charts.md)

## S35　给图加上背景之后

**随机实验**　Driessen 等 · PLOS ONE，2022

[Misleading graphs in context: Less misleading than expected](https://pubmed.ncbi.nlm.nih.gov/35704592/) · [DOI 10.1371/journal.pone.0265823](https://doi.org/10.1371/journal.pone.0265823)

**原文位置**　摘要与结果，有背景说明的两个折线图情境

**支持的范围**　在这两种情境中，研究者未检出纵轴截断对意见或数值估计的显著影响，背景信息影响了意见。

**局限**　没有检出显著影响不代表任何图形、任何场合都安全。研究设计和所测问题与感知差距实验不同。

用在 [数据可视化](../articles/charts.md)

## S36　剪辑引语的边界

**编辑规范**　Associated Press · News Values and Principles

[Telling the Story](https://www.ap.org/about/news-values-and-principles/telling-the-story/)

**原文位置**　Telling the Story，音视频引语和声音剪辑规范

**支持的范围**　美联社要求保留受访者原意，对声音片段内部剪辑、改变原话语境等有具体限制。

**局限**　新闻机构给自己的规范较严格。这里借用保持语义的原则，不把某家机构的完整操作规范推广到所有创作者。

用在 [视频剪辑](../articles/video.md)

## S37　自动字幕需要复核

**无障碍指南**　W3C · Web Accessibility Initiative

[Captions/Subtitles](https://www.w3.org/WAI/media/av/captions/)

**原文位置**　Captions/Subtitles，Automatic captions 部分

**支持的范围**　自动字幕可能漏字或写错词，造成含义改变。需要校对语音内容，并为理解内容所必需的非语言声音提供相应信息。

**局限**　指南说明为什么需要校对，没有给出各种语言的通用错误率。只抽查数字和否定词仍可能漏掉其他问题。

用在 [视频剪辑](../articles/video.md)

## S38　在不同底色上检查选区

**官方文档**　Adobe · Photoshop 桌面版

[在 Photoshop 中优化选区](https://helpx.adobe.com/cn/photoshop/desktop/make-selections/refine-modify-selections/refine-your-selection-and-mask.html)

**原文位置**　视图模式设置、调整模式

**支持的范围**　选择并遮住工作区支持在黑、白等底色上预览选区，并提供适用于头发等复杂边缘的细化方式。

**局限**　文档说明工具能做什么。实际要花多久、是否值得逐根修发丝，取决于素材、背景和交付尺寸。

用在 [图片抠图](../articles/cutout.md)

## S39　怎样把误删的细节找回来

**官方文档**　Adobe · Photoshop 桌面版

[在 Photoshop 中编辑图层蒙版](https://helpx.adobe.com/cn/photoshop/using/editing-layer-masks.html)

**原文位置**　选中蒙版缩览图后，使用黑、白、灰绘制蒙版的操作说明

**支持的范围**　图层蒙版用黑色隐藏、白色显示，灰色表示部分可见。只要原始像素还在，改蒙版就可以调整保留范围。

**局限**　不适用于已经破坏性删除且没有底稿的像素。其他软件的界面、快捷键可能不同。

用在 [图片抠图](../articles/cutout.md)

## S40　示例顺序会改变输出

**会议论文**　Lu 等 · ACL，2022

[Fantastically Ordered Prompts and Where to Find Them: Overcoming Few-Shot Prompt Order Sensitivity](https://aclanthology.org/2022.acl-long.556/) · [DOI 10.18653/v1/2022.acl-long.556](https://doi.org/10.18653/v1/2022.acl-long.556)

**原文位置**　长文集，实验部分关于示例排列与分类表现

**支持的范围**　在少样本分类任务中，提示里相同的几个示例换个顺序就可能显著改变表现。对一个模型有效的排列未必迁移到另一个模型。

**局限**　特定模型和分类任务的结果，不能推出通用的最佳示例顺序，也没有验证所有写作提示。

用在 [写提示词](../articles/prompting.md)

## S41　从真实失败里挑测试题

**工程实践**　Anthropic · Engineering

[Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)

**原文位置**　Demystifying evals for AI agents，Getting started 部分

**支持的范围**　工程团队建议从实际任务、历史失败和清楚的成功条件开始建立评测集，保留已解决的问题以便发现倒退。

**局限**　供应商分享的工程经验，面向智能体评测。本文缩小成个人练习，样例数量和节省的时间都没有经过该文验证。

用在 [写提示词](../articles/prompting.md)

## S42　会议摘要会错在哪

**会议论文**　Kirstein、Ruas 与 Gipp · COLING，2025

[What’s Wrong? Refining Meeting Summaries with LLM Feedback](https://aclanthology.org/2025.coling-main.143/)

**原文位置**　论文集 2100–2120 页，QMSum Mistake 数据集与错误分类

**支持的范围**　研究者对 200 份自动生成的会议摘要做人工标注，把错误分成 9 类，其中包括遗漏。

**局限**　来自特定会议数据集和摘要系统。不能据此估计你的会议记错责任人或日期的概率。

用在 [会议纪要](../articles/minutes.md)

## S43　会议回顾的输入限制

**官方文档**　Microsoft 支持 · Teams 个人版

[Microsoft Teams 中供个人使用的概要](https://support.microsoft.com/zh-cn/teams/meetings/recap-microsoft-teams-personal-use)

**原文位置**　关于会议转录以及 AI 生成的内容可能不准确、不完整的说明

**支持的范围**　AI 生成的回顾依赖转录文本，生成结果可能不完整或不准确，需要人工确认。

**局限**　描述特定产品的功能与限制。不能从这里推算别的会议软件的表现。

用在 [会议纪要](../articles/minutes.md)

## S44　纪要里的行动和责任人

**实务指南**　West Dunbartonshire Council

[Taking a minute of your meeting](https://www.west-dunbarton.gov.uk/housing/council-housing/tenant-participation/tenants-residents-groups/taking-a-minute-of-your-meeting)

**原文位置**　Taking a minute of your meeting，决定与行动记录

**支持的范围**　建议记录会上达成的决定、同意采取的行动和负责执行的人，便于会后跟进。

**局限**　面向居民组织的会议指南。这是记录规范，不是衡量纪要对团队效率影响的实验。

用在 [会议纪要](../articles/minutes.md)

## S45　追问一次真实经历

**实务指南**　英国政府 · GOV.UK Service Manual

[Using in-depth interviews](https://www.gov.uk/service-manual/user-research/using-in-depth-interviews)

**原文位置**　Using in-depth interviews，访谈过程与提问方式

**支持的范围**　鼓励受访者说出具体的故事和真实例子，追问当时做了什么，避免只得到抽象意见。

**局限**　一次访谈可以揭示一种困难，不能据此估计它在所有用户中有多常见。

用在 [需求沟通](../articles/brief.md)

## S46　在开发前试用原型

**实务指南**　英国政府 · GOV.UK Service Manual

[Making prototypes](https://www.gov.uk/service-manual/design/making-prototypes)

**原文位置**　Making prototypes，纸面草图与原型选择

**支持的范围**　原型可以从纸面草图做到接近真实服务的交互版本。应根据当前要验证的问题选择原型的精细程度。

**局限**　能在草图上完成一次任务，不等于在正式系统中也能完成，更不能证明有足够的付费需求。

用在 [需求沟通](../articles/brief.md)

## S47　写下验收条件

**实务指南**　英国政府 · GOV.UK Service Manual

[Writing user stories](https://www.gov.uk/service-manual/agile-delivery/writing-user-stories)

**原文位置**　Writing user stories，用户、需要、目标与验收条件

**支持的范围**　用户故事要说清为谁、要做什么、为何要做。验收条件把结果写成可以判断完成与否的检查项。

**局限**　这是团队协作方法。没有直接证据保证照模板写就能减少某个比例的返工。

用在 [需求沟通](../articles/brief.md)
