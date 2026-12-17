# @local/guarded-release · 0.1.0

[适配器](index.mjs)向 DSH 工具服务注册 guarded_release。对外只开放 status、check、submit；提交要求格式合规的票据。**格式检查不是授权**。对内容哈希、撤权代次、基线版本和票据重放的检查由独立后端负责。操作者签发能力不通过该工具暴露。

这里只公开标准适配器；不包含带本机路径的诊断入口、业务后端、样稿或签发材料。它不能单独提供安全发布。真实试点使用了诊断入口，验证记录见[实验说明](../../docs/evidence.md)。

从仓库根目录运行（Node.js 20+，无需网络或 DSH）：

~~~sh
node --test plugins/guarded-release/adapter.test.mjs
~~~

测试覆盖注册和调用前拒绝。不会签票、写仓或外发。
