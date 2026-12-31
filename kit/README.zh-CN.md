# 在自己的电脑上连接工具 · [English](README.md)

如果想让一个工具持续运行，供同一台电脑上的其他程序试用，可以按下文操作。如果只想比较一次，先看[简明步骤](../BUILD.md)。

在本目录用 Node 24.24。先读[协议](PROTOCOL.md)。仅供可信单用户回环环境，无隔离、公开托管和付款。先审代码，只用公开可逆样本。运行 **node start.mjs** 可临时比较。

核心四件为 core、host、client、relay。持久运行时将示例路径改为仓库外新建的私有目录。ORIGIN 替换为服务首行地址，ID 使用已批准的完整服务编号。撤回前保持各终端运行，最后用 Ctrl+C 停止。

```sh
node host.mjs /absolute/private/path/world.db
# Second terminal, same kit directory
node client.mjs ORIGIN serve stable.mjs /absolute/private/path/stable.key 1
# Third terminal
node client.mjs ORIGIN list paths paths
node choose.mjs ORIGIN order.json ID
node client.mjs ORIGIN withdraw stable.mjs /absolute/private/path/stable.key 2
```

撤回阻止新调用。停止进程可能留下旧记录。用原密钥和更高序号恢复。choose.mjs 是可替换的选择客户端，仅对授权的叶子服务比较 1 至 16 个样例。请保管好密钥。
