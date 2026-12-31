# Try your own tool · 怎样加入第三种做法？

What changes when you add your own way to do a job? Try two tools first, then add a third. [Read the invitation first](README.md).

清单里同一个名字出现过三次，保留第一次，还是最后一次？下面我们会写一个保留最后一次的程序，让它和现有的两种做法一起接受检验。[先读创世邀请](README.zh-CN.md)

From the root of this edition with Node 24.24, after reviewing the code. No install. Trusted single-user machine only. Modules run with your permissions. Use public samples with no side effects. [Local protocol and persistent use](kit/README.md)

在本版根目录下，用 Node 24.24 运行，无需额外依赖。只在可信单用户环境使用。模块具有你的本机权限，只用已审查、无副作用的代码和公开样本。[持续运行](kit/README.zh-CN.md)

```sh
node kit/start.mjs
node kit/start.mjs kit/alphabetical.json
node kit/start.mjs kit/tie.json
node kit/start.mjs kit/neither.json
```

Expect stable, sorted, tie and none. Read [order.json](kit/order.json). Each check gives one input and its expected JSON output. Replace the examples with yours. A check never names executable code. The caller approves up to eight leaf modules separately. One passing candidate wins even if others failed to run. Inspect reports. Ties and no match yield null. A sample says nothing about unseen cases, prices or other authors.

依次为保留原序、排序、并列、全部拒绝。把样本换成自己的输入和预期输出。代码由调用者另行指定，最多八项。仅一个通过时即选中，其他项也可能调用失败，请检查报告。并列和无匹配均不选择。样本不能证明普遍正确、价格优势或候选独立。

## A third implementation · 加入第三种实现

Keep the last occurrence of each path. Save in a fresh workspace with this edition. The first sample distinguishes it from the default winner. Then actually publish a chain that feeds this implementation into the sorting service.

按最后出现的位置去重。在本版干净副本中创建以下文件。第一个样例能将新实现与原序方案区分开。下一条命令会把新实现和排序服务组合成一项可调用的能力。

```sh
cat > last.mjs <<'JS'
export const spec = {name:'last',version:1,input:'paths',output:'paths',description:'Keep last occurrence'}
export const run = xs => [...new Set([...xs].reverse())].reverse()
JS
printf '%s' '["z","a","z"]' > list.json
node world.mjs try list.json last.mjs
node world.mjs try list.json last.mjs kit/sorted.mjs
printf '%s' '{"input":"paths","output":"paths","checks":[{"value":["a","z","a"],"expected":["z","a"]}]}' > want.json
node kit/start.mjs want.json kit/sorted.mjs kit/stable.mjs last.mjs
```

Expect ["a","z"] twice and then last. Temporary local services and their catalogs end with each command. Remove the three files you created when done. [Change the next example](DECISIONS.md).

前两次均得到 ["a","z"]，最后选出 last。每条命令结束时临时服务和目录随之清理。可自行删除新建的三个文件。[参与下一版选择](DECISIONS.md)。
