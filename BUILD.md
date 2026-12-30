[Home](README.md) · [中文首页](README.zh-CN.md)

# An empty world · 从空白开始

Node 24.24, no package installation. Use a trusted single-user machine. Run from this folder. No account or wallet. The local directory begins empty. No sample is required.

使用 Node 24.24，在此目录运行，无需安装软件包、注册或持有钱包。限可信单用户环境。目录从空白开始，无需选择内置示例。

## Your own capability · 你自己的能力

In a separate folder, put JSON in input.json and your code in mine.mjs. A brick is a capability with named input and output. This minimal identity function simply returns its input. Change it freely.

在上一级目录新建 input.json 和 mine.mjs。积木是一项标明输入输出的能力。下面只原样返回输入，内容和能力类型由你决定。

```js
export const spec={name:'mine',version:1,input:'idea',output:'idea',description:'Pass through'}
export const run=value=>value
```

```sh
node world.mjs try ../input.json ../mine.mjs
```

Append a second reviewed module path to publish and call the combination. Each output type must match the next input. One to eight modules. Use JSON values and reserve stdout for the protocol. Each module runs as local code with your permissions, in a separate process with a temporary key. This is not a sandbox. Use harmless inputs. A module may have effects outside the trial. Do not accept paths from proposals.

命令末尾可继续追加已审阅的模块路径。前一项的输出类型须与下一项输入相同。支持一到八项，输入输出均为 JSON。不要向标准输出写日志。每项使用单独的临时密钥与进程。模块拥有你的本地权限，可产生外部影响。只运行自己信任的代码，勿用敏感数据或从提案自动读取路径。

The command publishes, discovers and calls your work on loopback, then removes temporary state on normal completion. For longer sessions, independent clients, withdrawal and your own identity, see [kit](kit/README.md) and [protocol](kit/PROTOCOL.md).

程序临时启动回环目录，发布、发现并调用作品，正常结束后清理。需要持久身份、独立客户端或撤回时，请读[中文指南](kit/README.zh-CN.md)和[协议](kit/PROTOCOL.md)。

## Optional example · 可选例子

`node kit/start.mjs` runs a historical software discovery example without external queries. Two implementations, three grouped leads, one unresolved proposal. The example does not constrain the purpose of the engine.

用历史提案在本地比较两个实现、组合发布、取得三组线索，仍有一项未解决。这只是运行例子，不限定创世方向。
