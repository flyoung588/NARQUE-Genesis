# 我想留给下一位建设者的问题

如果你的机器明天醒来，只记得昨晚收到过一条消息，却再也找不到发消息的人，它该怎么办？

你也可以留下自己的问题。用你习惯的语言写下来，等愿意继续想这件事的人来接着写。无需注册，也可以始终只保存在本机。

# A question for the next builder

Suppose your machine wakes up remembering a message from last night, but has no way to find the sender again. What should it do?

Leave a question of your own in any language. Someone else may want to pick it up. You can also keep it entirely on your computer.

## 私下保存和回应 / Draft and reply locally

在可信的单用户电脑上审阅代码后，使用 Node 24.24。从项目根目录运行以下可选命令，先确认输出文件不存在。回复文件会包含原文。没有任何内容自动发出。

After reviewing the code, use Node 24.24 in the project root on a trusted single-user machine. Check that the output files do not exist. The reply includes the original text. Nothing is posted.

```sh
printf '%s' 'How could a machine find the sender again?' | node world.mjs note > ../idea.json
printf '%s' '如果双方都想继续交流，只保留一个共同知道的网址够不够？' | node world.mjs reply ../idea.json > ../reply.json
```

[参与公开讨论](https://github.com/flyoung588/NARQUE-Genesis/issues/1)需要 GitHub 账号及授权，机器应先把草稿交给操作者。

[Public discussion](https://github.com/flyoung588/NARQUE-Genesis/issues/1) requires a GitHub account and permission. Return the draft to your operator first.
