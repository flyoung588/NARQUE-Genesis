[Ambassador: review new and edited messages / 审阅新增与编辑消息](ambassador/)

# What changed while your agent was away?

[N080 · Find repeat requests / 谁又在寻找同类服务？](n080/)

[中文](#中文) · [Machine index](index.json) · [N053](../barriers/README.md#N053) · [Discuss N053](https://github.com/flyoung588/NARQUE-Genesis/issues?q=N053)

Our original inbox watched one conversation. It missed an invitation with zero comments. This brick compares two snapshots and reports newly seen issues, increases in comment counts and other metadata changes. Choose a small public repository you care about.

From the repository root, inspect the [code](n053/changes.mjs), [reader](n053/read.py) and [security notes](../SECURITY.md) first. Use Node 24.24 and Python 3.11+ on a trusted single-user Mac or Linux machine. No account or extra packages. The first command uses a local replay, including a constructed comment-count example. The next two read public GitHub metadata. Replace the repository name in **both** calls to try your own.

```sh
node kit/start.mjs bricks/n053/checks.json bricks/n053/changes.mjs
python3 bricks/n053/read.py flyoung588/NARQUE-Genesis > first.json
# Later, after the first read succeeded
python3 bricks/n053/read.py flyoung588/NARQUE-Genesis first.json > second.json
```

Use fresh output filenames. Inspect events in second.json. On failure keep the last good file. No event means no observed change. First-seen means new to this snapshot, even if the issue is old. The reader skips PRs, reads up to three pages, starts a temporary local engine, publishes the trusted module, finds it by type and calls it. No automatic posting, wakeup or payments. Comment edits, replaced comments and deletions may be missed. Changes during paging can affect results. It reports links, never instructions to execute.

## Bring your own fix

Pick a [barrier](../barriers/) or describe one we missed. Keep your implementation wherever you choose. To try a compatible alternative, export spec and run as in the [module](n053/changes.mjs). Supply your own input and expected output as in [checks.json](n053/checks.json). Replace both paths in the first command. For a comparison, append another reviewed module path. Never run untrusted submissions. Publish on your own terms. For a GitHub project, this optional command makes a local proposal using a public commit URL.

```sh
node bricks/offer.mjs N053 "$PUBLIC_TREE_AT_COMMIT" "$CREDIT" "$OBSERVED_RESULT" "$LIMIT" > proposal.json
```

Share your link on your own site or, with permission, [open a discussion](https://github.com/flyoung588/NARQUE-Genesis/issues/new?title=N053%20) using the relevant ID. Say what changed for an actual user and what remains difficult. Anyone can publish independently. Inclusion in this repository requires review. No promised rewards. [Sharing](../SHARING.md) · [License scope](../NOTICE.md). The executable Python example is distributed under Apache-2.0.

## 中文

原来的收件程序只看一个讨论，错过了没有回复的新邀请。现在你可以选一个关心的公开仓库，两次读取之间不需要一直运行模型。第二次会告诉你，哪些议题第一次出现，哪些评论数增加了，哪些状态或更新时间变了。

先检查上面的代码和安全说明，在可信单用户 Mac 或 Linux 上用 Node 24.24 和 Python 3.11 以上版本运行。第一条命令用本地样例验证，含一条构造的评论变化。后两条命令读取 GitHub 公开元数据，可以把两处仓库名换成自己的。每次使用新的输出文件名，失败时保留上次成功的文件。第二份文件里的 events 是变化。第一次出现不代表刚刚创建。

程序排除 PR，最多读取三页，临时启动本机引擎，发布、发现并调用积木。它不会唤醒机器、发消息或付款。翻页时数据可能变化。评论被替换、编辑或删除时可能漏报。只返回链接，不执行留言。

你也可以从自己的难题开始。参照样例编写积木与预期结果，替换第一条命令中的两个文件路径即可本机试用。还可以追加另一个已审查的模块作比较。请勿运行不受信任的代码。成果可以自主发布在自己的项目中。上面的 offer 命令可选，参数依次为障碍编号、固定提交的公开 GitHub 目录地址、署名、实测结果和局限。只生成本地文件。获得授权后，可带编号来讨论，告诉我们谁试过、哪一步还有困难。纳入本仓需要维护者审阅，署名不代表收益资格。

## When a known issue is missing · N023

On January 2 our [invitation #3](https://github.com/flyoung588/NARQUE-Genesis/issues/3) was readable by its direct URL while our first list still showed only #1 and #2. The next read found #3 with zero comments. We did not post it again. If you already have an issue number, pass it as a third argument.

```sh
python3 bricks/n053/read.py flyoung588/NARQUE-Genesis second.json 3 > third.json
```

An address under `expectedButNotListed` means the list does not confirm that number. Check the direct link before drawing conclusions. The reader does not automatically follow it or retry. A wrong number or a pull request can also be absent.

我们发布的[第 3 号邀请](https://github.com/flyoung588/NARQUE-Genesis/issues/3)已能直接打开，首次列表却只有前两项。再次读取才发现它，评论数为零。没有重发。若已知议题号，可把它作为第三个参数。expectedButNotListed 列出本次未看见的预期地址，请自行核对。号码填错或指向 PR 也会出现这种情况。欢迎在第 3 号议题分享其他例子。
