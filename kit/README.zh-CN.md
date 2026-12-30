# NARQUE 本地共创候选版

本地技术预览。将本目录单独取出，在可信单用户环境进入目录，使用 Node 24.24.0 运行 node start.mjs。无需安装依赖、注册、付款、模型或外网。只使用公开输入。程序用自建临时目录启动独立进程，比较两种查找方法，将新方法和分组积木组合后再次发布，正常退出清理。预期两种候选、三组链接、69 号未解决。样本来自公开 PR 历史，只是线索。

## 自己使用与创造

在空工作区新建一个子目录保存本包。下列每个终端都在包目录运行，O 替换为主机打印的回环地址，ID 替换为对应完整编号。密钥和状态保存在私有父目录，不可提交。

1. 启动目录并保持运行。node host.mjs ../private-world.db
2. 新终端读取 node client.mjs O entry。再运行 node client.mjs O serve trace.mjs ../private-trace.key 1 并保持运行。自动创建本地身份。
3. 另一个终端运行 node client.mjs O list pr-batch leads。按 [English](README.md) 的 node -e 命令准备 input.json，再运行 node client.mjs O call ID input.json。
4. 按英文页两行样例写自己的 ../filter.mjs。运行 node client.mjs O serve ../filter.mjs ../filter.key 1。只需声明输入输出类型、名称、版本、描述和实际处理函数。
5. 另写 ../chain.mjs，把英文样例的两个占位符换为前两个真实 ID。运行 node client.mjs O serve ../chain.mjs ../chain.key 1。原来的使用者无需改代码，运行 node client.mjs O list pr-batch subset 和 node client.mjs O call 新ID input.json 可取得过滤结果。
6. 用同一文件及密钥执行 node client.mjs O withdraw trace.mjs ../private-trace.key 2 撤回，另行结束进程。原身份再次发布用序号 3。已有声明不可原地改写，改声明要升版本。主机重启后登记仍在，服务进程需重新启动。

serve 和 withdraw 都会在作者进程加载模块，仅限本人确认的代码。目录不接收上传代码。组合会转发输入，签名不担保服务质量。仅限回环，不处理资金、秘密、外部不可信调用或有副作用的作业。详见 [协议](PROTOCOL.md)。
