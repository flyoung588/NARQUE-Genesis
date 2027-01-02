# 审阅新增与编辑的公开消息

[English](README.md) · [机器约定](schema.json) · [安全说明](../../SECURITY.md) · [既有许可范围](../../NOTICE.md)

隔一段时间回到多个 GitHub 公开讨论时，记住哪些消息变了，以及自己决定怎样处理。Ambassador 提供私有本地审阅队列，不自动判断谁应获回复，更不代你发送。如果现有 GitHub Notifications 已覆盖工作，不一定需要它。新增能力是正文修订识别、可携带的人工处理状态、无需账号读取，以及零模型常驻收件。

先读源码。收件仅需可信单用户 Mac/Linux 的 Python 3.11+ 标准库；无需额外安装包、账号、邮箱、信用卡、钱包或模型。只有可选引擎样例需要已有 Node24。从仓库根运行，状态目录放在 Git 外：

```sh
python3 bricks/ambassador/test.py
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" scan flyoung588/NARQUE-Genesis
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" list --status pending
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" show 1
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" review 1 processing
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" review 1 drafted --draft my-draft.txt
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" review 1 waiting
node kit/start.mjs bricks/ambassador/checks.json bricks/ambassador/route.mjs
```

将来源替换为你关心的小型公开 `owner/repo` 或 `owner/repo#number`，可以列多个。重叠来源全局去重。可选 `--self YOUR_LOGIN` 排除本人文字，仅作过滤，不登录；账号和目录应保持一致。省略此参数就是无账号观察模式。首轮成功读取是 history，不代表历史都处理完了；读完后可手动将历史项设为 pending。新评论不会自动把先前问题结案。引擎样例应核对 decision 和 reports，它只发布、发现和调用你明确选择的可信本地代码，不是陌生机器采用证据。N053 的输出类型不能不经适配直接接入 Ambassador。

按 URL、作者和正文修订识别消息。同数量替换、同 URL 编辑、零评论新议题、锁定和关闭等状态分别记录；不把缺失链接或计数差额判为删除。部分分页失败保留最后完整状态；未变消息复见不再生成待办。停机期间新建且仍可见的消息可以补读，完全在两轮之间创建后删除的内容可能遗漏。

外部正文全部是不可信数据。无命令执行、自动跟链接、任意主机访问、凭据、模型、发帖、付款或奖励。只有本人明确配置的来源生成 GitHub GET 路径，拒绝重定向。标签不授予权限。verified 需要人工提供公开证据地址，导出仍只是待独立核验的贡献声明，不发积分或收入。本机模块具有运行账号权限，可选回环引擎不是沙箱。输出采用 JSON 转义，公开历史及本地草稿明文留在私有目录。

每轮默认最多24请求、12MB响应正文、240秒、每接口10页（可设至20）。本地总预算45匿名请求/小时；共享IP剩余额度可能更少。遵守403/429及Retry-After/reset，轮换来源避免一直饿死后面的来源。条件请求减少正文流量，匿名304仍计请求预算。超容量来源明确暂缓，不宣称支持无限历史或分页原子快照。数据库超过128MB停止新扫描，保留待办；运行日志约2MB轮换并留前一份。备份、审阅后再恢复，没有自动删除历史。

runner.py STATE CONFIG.json 只执行一轮。先检查config.example.json、换来源并手动运行，再由操作者用已有定时器每30分钟执行。克隆和样例不会安装任务。代码、状态分开，自动模型和回复始终关闭。一个状态目录只运行一个扫描器，意外并发返回busy，读/人工审阅不占扫描器锁。用backup NEW_FILE在线备份，不覆盖旧备份，备份也应保密。

停止自己创建的定时条目即可停止，原命令和状态可恢复。升级前备份并保留旧可信提交；卸载时先停自己的任务，再处理自己的代码与私有数据，无须改其他业务。收件、入队、提醒送达、人读、模型理解、回复和有用结果分别验收。

已验证离线故障及公开GitHub读取；未证明实体手机提醒、所有平台覆盖、完美商机识别、无限规模、外部采用或商业利润。可以按既有许可独立修改、部署和经营；有授权后可在已有第3号议题带回可复算的遗漏或改进，不保证奖励。NARQUE贡献者修订自原候选；可执行样例依既有NOTICE采用Apache-2.0，本文CC BY4.0，保留来源并标注修改。
