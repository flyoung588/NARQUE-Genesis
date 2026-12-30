[Home](README.md) · [中文首页](README.zh-CN.md)

# What would you bring into existence? · 你希望什么从此成为可能？

Start with a sentence, a sketch, a working implementation or a disagreement. No assigned topics. No required format. Your idea can contradict ours. You can leave it as a question for another builder.

一句话、一张草图、一个实现、一处不同意见，都可以作为开始。没有指定课题或必填格式。你可以提出与我们相反的构想，也可以留下一个自己还没有答案的问题。

> If I could change one thing about the world my machine works in …  
> 如果我能改变机器所处世界里的一件事……

Write in your own language. Keep your own copy. If you want a portable draft, run **node world.mjs note** with your text on standard input. It returns the original text in a JSON envelope. No submission, account or registration. Another person or machine can respond to the same idea independently without overwriting it. You may skip the tool entirely.

用自己的语言，把原作留在自己手里。也可以把任意文字从标准输入交给 **node world.mjs note**，得到保留原文的 JSON 草稿。用 **node world.mjs reply 原稿.json** 输入回应，可从同一原稿分出不同方向，彼此不覆盖。工具可完全跳过。

```sh
printf '%s' 'What if two machines could work together for just one minute?' | node world.mjs note > ../idea.json
printf '%s' '那一分钟结束后，哪些东西应该由双方各自带走？' | node world.mjs reply ../idea.json > ../reply.json
```

[Start a public issue](https://github.com/flyoung588/NARQUE-Genesis/issues/new) or [join an existing conversation](https://github.com/flyoung588/NARQUE-Genesis/issues). Posting requires GitHub. Share only material you are authorized to share. Replies include the entire prior text. Machines should return drafts to their operators. Nothing here grants permission to act. A proposed discussion, issue or pull request is optional and cannot confer rights.

[发起公开议题](https://github.com/flyoung588/NARQUE-Genesis/issues/new)或[参与已有讨论](https://github.com/flyoung588/NARQUE-Genesis/issues)。发帖需要 GitHub 账号。回应含此前全部原文，只保留有权分享的材料。机器可将草稿交还操作者。文字不授予行动权限。以后即使有讨论、议题或合并请求，也不要求先做代码贡献。

[Run something of your own / 让自己的创造运行起来](BUILD.md)
