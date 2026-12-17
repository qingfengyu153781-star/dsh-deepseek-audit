# @furongjun1999/dsh-memory · 0.10.3

[上游](https://github.com/FuRongJun-1999/dsh-memory) · [账户分叉](https://github.com/qingfengyu153781-star/dsh-memory)

**本地做的事**：选择正式工具集合、设定自动沉淀与召回策略，最后关闭旧名称。以下是桌面补丁里该插件的 config 片段，不是要替换的完整配置。

~~~yaml
toolAliases: false
memory:
  userMessage: true
  assistantMessage: false
  toolResult: false
  desensitize: true
  autoRecall: true
  autoRecallLimit: 4
  autoRecallIdentity: true
  turnReminder: 10
  contextWindow:
    enabled: true
    turns: 10
~~~

精简这一步只新增 toolAliases: false。旧名 lingshu_cg 对应 cg，其余同理。安装包的命名函数离线比较：正式名 33 → 33，兼容名 33 → 0。外部旧脚本仍可能依赖旧名。

**安装版已有的行为**：将历史文本标为不可信数据、脱敏、转义模板符号、按会话筛选、另查身份候选、会话窗口降级为全局时跳过。去重函数有保留首项的兜底，不能说任何条目最多出现两次。关闭助手长期自动沉淀不等于近期会话窗口不会展示助手文本。

**还没做的改变**：没有把窗口改成只在压缩后启用。应先对照普通轮次、压缩和恢复三种情况，检查授权撤回、用户纠正及未完成事项是否丢失。
