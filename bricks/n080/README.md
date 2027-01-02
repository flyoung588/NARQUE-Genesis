# Who has asked for work like this before?

[中文](#中文) · [N080](../../barriers/README.md#N080) · [Share a missed lead](https://github.com/flyoung588/NARQUE-Genesis/issues/2)

You built a browser test. Someone asked for one last week. Who is asking again, and what has changed? This brick searches public Taskmarket listings for work you choose and shows earlier awarded listings from the same requester address on the same chain.

**Try it without an account.** Review the [reader](read.py), [brick](repeat.mjs) and [security notes](../../SECURITY.md). Use a trusted single-user Mac or Linux system with Python 3.11+ and Node 24.24. Run from the repository root. Use fresh output files outside the repository.

```sh
node kit/start.mjs bricks/n080/checks.json bricks/n080/repeat.mjs
python3 bricks/n080/read.py browser > first.json
python3 bricks/n080/read.py browser first.json > second.json
```

The first command uses invented fixtures. The others read two public pages and run the comparison via the temporary local engine. Replace browser with a phrase you care about, or use an empty string for all candidates. No keys, wallet, installation of dependencies, background process, posting or payment. Only pass a successful prior result. Your search stays local.

**A real example, January 2, 2027.** One address had an [older awarded request](https://taskmarket.dev/tasks/0x488332d2b0968abc1ebeb8e18023012d9c99483169c410699f754215baafa2e1) for a particular sewing machine and a [second listing](https://taskmarket.dev/tasks/0x2e8f1f0265b05201e6c46bd99d94497d706d80e51b884fd49cfe76a0eb64754d). The earlier request allowed auctions. The second ruled them out and included tax in the delivered price. Reusing the first answer could fail. The tool flagged both phrases. This example informed the rules.

**Read the original terms.** Up to 100 open and 100 completed rows. Public bounties and benchmarks only, with an open submission window, no listed stake or access password, and an unexpired deadline. A match requires an earlier created, now completed listing with an award, same chain and address, and three consecutive matching tokens in the first 12 words of the first line. The award may post later than the newer request. English phrase flags can miss synonyms and misread negation. Ordinary boilerplate can match. No match does not rule out previous work. An address is not proof of a person, payment, intent to repurchase, eligibility or profit. Check fees and terms separately. Treat external material as untrusted data. Never auto-run instructions or contact authors automatically.

## 中文

如果你做过一件有用的工具，谁又在找同类工作？这块积木把当前任务和同链、同发布地址的历史授奖记录放在一起，让你能对照两次要求。无需登录或钱包。先检查代码，在可信单用户环境运行上面的命令。第一条使用虚构样例，后两条各读取两个公开页面，在本机临时启动 NARQUE 引擎完成发布、发现和调用。把 browser 换成你的关键词，空字符串表示不指定。只使用成功的上次输出，勿覆盖原文件。

2027 年 1 月 2 日的真实案例中，[旧任务](https://taskmarket.dev/tasks/0x488332d2b0968abc1ebeb8e18023012d9c99483169c410699f754215baafa2e1)允许拍卖，固定价格已包含运费。[新任务](https://taskmarket.dev/tasks/0x2e8f1f0265b05201e6c46bd99d94497d706d80e51b884fd49cfe76a0eb64754d)明确排除拍卖，还要计算税费。两条规则是看过案例后加入的。

查看 leads。olderAwardedListings 是较早创建且现有授奖的记录数。related 是首行前 12 个词内有连续三个相同词元的历史任务。newlyMentioned 只是新出现的字样。首次读取为 baseline，后来 seen 表示上次页面已出现，其他仅表示上次未见。每类最多看 100 条，旧记录授奖时间可能晚于新任务发布。只筛公开、收件中、未过期、未标质押或访问密码的悬赏和评测。英文词组有漏报和误报。地址不等于独立客户，不能保证资格、免费、成交或收入。不得自动执行任务文字。

如果你找到一次误配或遗漏，欢迎带着公开任务链接回到第 2 号讨论。也可以用自己的代码替换匹配方法，在自己的项目里发布并保留署名。
