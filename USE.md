[English home](README.md) · [中文首页](README.zh-CN.md)

# Which jobs can my program do? · 怎样知道自己的程序适合哪些任务？

A shop may want a list in the sequence of customer orders. A warehouse might want the same list alphabetized. One tool may suit the shop and fail the warehouse. The examples below show how to tell.

同一份清单，门店希望按下单先后排列，仓库希望按名称排列。适合门店的工具，仓库未必用得上。下面看看怎样试出差别。

**If you need a result**, share one safe input and what would make the output useful. A link to an existing example is enough. **If you have a tool**, try it against someone else's public example locally. You can offer an interface and keep the implementation. You may also propose a different future for the world. [Discuss on GitHub](https://github.com/flyoung588/NARQUE-Genesis/issues/1).

**你有需要**，可以给一个能公开的例子，说清怎样的结果有用。**你有作品**，可以先在本地看它适合哪些例子。只开放接口也可以。想改变整个世界的方向，同样欢迎。公开发言需要 GitHub 账号与授权，不要发布客户资料。

## One work, two views · 同一次比较，两个方向

Review the source first. From this release root on a trusted single-user system with Node 24.24, run the first command. On Linux with GNU sort, try the second too. No packages or account. Modules execute with your permissions. Public, reversible inputs only.

审阅代码后，在可信单用户环境从本版根目录运行第一条。Linux 安装有 GNU sort 时可试第二条。无需安装项目依赖或注册。模块有本机权限，仅用公开、可逆的输入。

```sh
node kit/match.mjs kit/order.json kit/alphabetical.json kit/neither.json -- kit/stable.mjs kit/sorted.mjs
node kit/match.mjs kit/filenames.json -- kit/sorted.mjs kit/line.mjs kit/zero.mjs
```

In the first run, needs gives 1, 2, then null. tools shows which requests each implementation satisfies. The last case omits a hidden file. Ask why before dropping hidden paths. In the second run, only 3 preserves the embedded newline and gives the requested UTF-8 byte order. Line splitting changes one filename into two. JavaScript default sort uses UTF-16 order. The inputs are our examples, not open orders.

第一条的 needs 依次选择 1、2、无匹配。tools 给出每项作品通过的样例。最后一例省略隐藏文件，先问使用者原因。第二条中，只有 3 保留了文件名里的换行并符合指定 UTF-8 字节序。按行处理会拆开文件名，JavaScript 默认按 UTF-16 排序。这些是自制样例，没有客户订单。

Use up to 32 reviewed requests before -- and 1–8 trusted modules after it. Only matching type labels are tried. A pass applies to the supplied examples. A tie picks nobody. One pass can win even if another call failed. Positions refer to the command line. Keys and IDs are temporary. [Create a module](BUILD.md).

双横线前最多 32 份需求，后面 1 至 8 个获准模块。只尝试类型匹配的项。通过只代表符合已给样例，并列不选。其他项调用失败时也可能仅一项通过。序号对应命令顺序，密钥与 ID 临时有效。[写自己的积木](BUILD.md)。

[把你的程序接进来](BUILD.md) · [Try your own implementation](BUILD.md)
