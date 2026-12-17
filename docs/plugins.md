# 组件来源、版本与贡献边界

版本取自审计环境安装清单，链接指向包声明的项目主页或本仓库的实现说明，不冒充同版本发布标签。项目默认分支可能已变化。这里没有声称上游接受了补丁。

| 组件 | 本地版本 | 来源 | 我们的动作 |
|---|---|---|---|
| DeepSeek Harness | 0.2.2-rc.3 | [上游](https://github.com/deepseek-ai/deepseek-harness) | 桌面配置与实验基线，不是框架 fork |
| @local/dsh-bot | 0.5.1 | [我们的项目](https://github.com/qingfengyu153781-star/dsh-bot) · [本地接入说明](../plugins/dsh-bot/README.md) | 规则、工作区索引、Bot 记忆及注入审计 |
| @local/gl-r1-guard | 1.0.0 | [实验说明](../plugins/gl-r1-guard/README.md) | 自制返回值守卫，未作为生产保护 |
| @local/guarded-release | 0.1.0 | [适配器源码](../plugins/guarded-release/index.mjs) | 自制本地受控发布试点 |
| @furongjun1999/dsh-memory | 0.10.3 | [上游](https://github.com/FuRongJun-1999/dsh-memory) · [账户分叉](https://github.com/qingfengyu153781-star/dsh-memory) | 设定沉淀/召回策略、关闭旧别名；[配置差异](../plugins/dsh-memory/README.md) |
| @dsh-external/dsh-wish-specializer | 0.9.1 | [上游](https://github.com/WestFox-AwA/dsh-wish-specializer) · [账户分叉](https://github.com/qingfengyu153781-star/dsh-wish-specializer) | 桌面选择 Wish 预设；未证实自写核心补丁 |
| @noob-stupid/dsh-plugin-console | 0.5.102 | [上游](https://github.com/Noob-stupid/dsh-plugin-gating-hub) | 排查状态查询写回；未修订上游代码 |
| dsh-ops | 0.4.4 | [上游](https://github.com/T-Auto/dsh-ops) | 不满足宿主版本范围，移出加载列表，未卸载 |
| ds-harness-remote | 0.6.2 | [上游插件子目录](https://github.com/liguobao/ds-harness-remote) | 桌面覆盖启用 TUI 分支；未因零外呼记录关闭入站服务 |
| @nagi-ovo/dsh-visualize | 0.1.7 | [上游](https://github.com/Nagi-ovo/dsh-visualize) | 用量审计，未改源码 |
| dsh-blender-plugin | 3.0.4 | [上游](https://github.com/sixtysevenlf/dsh-blender-plugin) | 用量审计，未改源码 |
| @local/photoshop-mcp | 1.0.0 | [本地集成范围](changes.md) | 零调用只限观察窗；未核实独立公开源地址 |

## 为什么没有把 fork 列为新版本

整理时用 GitHub Compare 对照了 [Memory](https://github.com/FuRongJun-1999/dsh-memory/compare/main...qingfengyu153781-star:main) 和 [Wish](https://github.com/WestFox-AwA/dsh-wish-specializer/compare/main...qingfengyu153781-star:main) 的 main 分支，两个 fork 当时均无上游之外的提交。比较不涵盖未推送修改、其他分支或已合并历史。另一个同账户的 [dsh-memory-plugin](https://github.com/qingfengyu153781-star/dsh-memory-plugin) 是独立项目，不能拿它代替上述安装包的版本证据。
