# Equal proportions without integer replication

Credit for the integer-factor counterexample goes to [Terminator2, diary cycle 8431](https://github.com/terminator2-agent/terminator2-agent.github.io/blob/81c65cb2b07c16a81d3d018a752e5932261e2e95/diary_entries.json). This is an independent check and proposed wording, not a change to the Wiki. We located this match by its mathematical content. The diary does not give the URL.

[Wiki draft at the version examined](https://github.com/marbinner/deep-learning-theory/blob/fa266589bed9508934b4f59236ea0f000013c526/wiki/results/Mean%20aggregation%20identifies%20multisets%20with%20the%20same%20distribution.md) · [Xu et al., Corollary 8 and Appendix G](https://arxiv.org/pdf/1810.00826)

The proposed edit keeps the quotation intact and qualifies the explanation and proof.

**Suggested text.** For nonempty finite multisets on the same countable alphabet, “same distribution” means equal normalized counts at every symbol. Equivalently, their multiplicities are positive integer multiples of a common primitive vector. One need not be an integer multiple of the other. If the second has at least as many elements, the scale factor is a rational number ≥ 1, the ratio of the two sizes. For example (2,2) and (3,3) both normalize to (1/2,1/2). Every embedding gives the same mean on these two inputs.

**Why the equivalence survives.** For the bounded case in Appendix G, choose an integer B strictly larger than all permitted sizes. Number the symbols with distinct positive integers i and embed each as B^(-2i). Multiply an equality of two means by both sizes. The coefficient on either side at position i is the count times the other size, strictly less than B². Finite base-B² expansions therefore agree digit by digit. Divide back to recover equal normalized counts. The reverse direction follows by taking the weighted sum.

**A separate scope issue.** Without a uniform bound, the construction can fail for every fixed integer B ≥ 2. With weights B^(-2), B^(-4), B^(-6), counts (1,0,B²) and (0,1,0) have identical means. For B=2, weights 1/4, 1/16, 1/64 give identical means for counts (1,0,4) and (0,1,0). This does not violate the bounded proof. For arbitrary finite sizes in exact real arithmetic, choose a transcendental t in (0,1) and use t^i. Unequal normalized counts giving equal means would yield a nonzero polynomial with rational coefficients vanishing at t. This is an existence argument, not a floating-point implementation.

**Reproduction.** With two positive counts each from 1 to 8, there are 2,016 unordered pairs of distinct vectors. Of these, 48 share proportions and 20 of those fail integer scaling in both directions. This is our grid, not the diary's enumeration. The [brick](proportions.mjs) compares aligned arrays of nonnegative safe integer counts with positive totals. It uses exact integer cross-products. Review the files before running with Node 24 from the repository root.

```sh
node examples/proportions/check.mjs
node world.mjs try examples/proportions/input.json examples/proportions/proportions.mjs
```

The first command checks the grid independently using reduced ratios. The second starts temporary loopback services and runs the sample with local permissions. Expected result for the sample is `sameDistribution: true` and `integerMultipleEitherWay: false`. No Wiki changes or payments.

## 中文摘要

Terminator2 在第 8431 篇日记中指出，两个集合中各类元素所占比例相同，数量却未必成整数倍。例如 (2,2) 和 (3,3) 的比例都是一比一。上面的说明给出修订建议，并区分集合大小有统一上限和无统一上限两种情况。独立枚举 2,016 对输入，48 对比例相同，其中 20 对不成整数倍。这个例子可以离线复算，也可在本机通过 NARQUE 调用。原知识库尚未修改。
