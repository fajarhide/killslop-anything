# Clean Chinese corpus sources

Human-written Chinese, all published before 2022. `scripts/fetch-zh-corpus.sh` holds the
selection rule and rebuilds this folder. The rule was fixed before any threshold tuning:

- Official texts: ten State Council regulations and notices from gov.cn. The text is the
  paragraphs of the page's content block, one paragraph per `<p>`.
- Technical docs: in each repo at its pinned commit (dated before 2022-01-01), the first 4
  Markdown files by sorted path under the listed directory that hold at least 800 Han
  characters. Copied verbatim.
- Each text is split at blank lines outside code fences into parts of at most about 6,000
  characters. A short last part joins the one before it. A part is kept when it has at least
  800 characters and 400 Han characters.

No file here may be edited or dropped to make a rule pass.

## Copyright basis for the official texts

Article 5 of the Copyright Law of the People's Republic of China (2010 and 2020 texts) says the law does not apply to laws, regulations, resolutions,
decisions and orders of state organs, other documents of a legislative, administrative or
judicial nature, and their official translations. The State Council regulations (条例) and
notices and opinions (通知, 意见) below are such documents. They were fetched from gov.cn on 2026-12-15.

## Official texts (21 files from 10 documents)

| file | document | published | license |
| --- | --- | --- | --- |
| `gov-9440-1.md` | [国务院关于促进云计算创新发展培育信息产业新业态的意见](http://www.gov.cn/zhengce/content/2015-01/30/content_9440.htm) | 2015-01-30 | No copyright (Article 5) |
| `gov-9784-1.md` | [国务院关于印发《中国制造2025》的通知](http://www.gov.cn/zhengce/content/2015-05/19/content_9784.htm) | 2015-05-19 | No copyright (Article 5) |
| `gov-9784-2.md` | [国务院关于印发《中国制造2025》的通知](http://www.gov.cn/zhengce/content/2015-05/19/content_9784.htm) | 2015-05-19 | No copyright (Article 5) |
| `gov-9784-3.md` | [国务院关于印发《中国制造2025》的通知](http://www.gov.cn/zhengce/content/2015-05/19/content_9784.htm) | 2015-05-19 | No copyright (Article 5) |
| `gov-9784-4.md` | [国务院关于印发《中国制造2025》的通知](http://www.gov.cn/zhengce/content/2015-05/19/content_9784.htm) | 2015-05-19 | No copyright (Article 5) |
| `gov-10002-1.md` | [国务院关于积极推进“互联网+”行动的指导意见](http://www.gov.cn/zhengce/content/2015-07/04/content_10002.htm) | 2015-07-04 | No copyright (Article 5) |
| `gov-10137-1.md` | [国务院关于印发促进大数据发展行动纲要的通知](http://www.gov.cn/zhengce/content/2015-09/05/content_10137.htm) | 2015-09-05 | No copyright (Article 5) |
| `gov-10137-2.md` | [国务院关于印发促进大数据发展行动纲要的通知](http://www.gov.cn/zhengce/content/2015-09/05/content_10137.htm) | 2015-09-05 | No copyright (Article 5) |
| `gov-10137-3.md` | [国务院关于印发促进大数据发展行动纲要的通知](http://www.gov.cn/zhengce/content/2015-09/05/content_10137.htm) | 2015-09-05 | No copyright (Article 5) |
| `gov-5211996-1.md` | [国务院关于印发新一代人工智能发展规划的通知](http://www.gov.cn/zhengce/content/2017-07/20/content_5211996.htm) | 2017-07-20 | No copyright (Article 5) |
| `gov-5211996-2.md` | [国务院关于印发新一代人工智能发展规划的通知](http://www.gov.cn/zhengce/content/2017-07/20/content_5211996.htm) | 2017-07-20 | No copyright (Article 5) |
| `gov-5211996-3.md` | [国务院关于印发新一代人工智能发展规划的通知](http://www.gov.cn/zhengce/content/2017-07/20/content_5211996.htm) | 2017-07-20 | No copyright (Article 5) |
| `gov-5211996-4.md` | [国务院关于印发新一代人工智能发展规划的通知](http://www.gov.cn/zhengce/content/2017-07/20/content_5211996.htm) | 2017-07-20 | No copyright (Article 5) |
| `gov-5382991-1.md` | [中华人民共和国政府信息公开条例](http://www.gov.cn/zhengce/content/2019-04/15/content_5382991.htm) | 2019-04-15 | No copyright (Article 5) |
| `gov-5382991-2.md` | [中华人民共和国政府信息公开条例](http://www.gov.cn/zhengce/content/2019-04/15/content_5382991.htm) | 2019-04-15 | No copyright (Article 5) |
| `gov-5419761-1.md` | [国务院办公厅关于促进平台经济规范健康发展的指导意见](http://www.gov.cn/zhengce/content/2019-08/08/content_5419761.htm) | 2019-08-08 | No copyright (Article 5) |
| `gov-5443963-1.md` | [优化营商环境条例](http://www.gov.cn/zhengce/content/2019-10/23/content_5443963.htm) | 2019-10-23 | No copyright (Article 5) |
| `gov-5443963-2.md` | [优化营商环境条例](http://www.gov.cn/zhengce/content/2019-10/23/content_5443963.htm) | 2019-10-23 | No copyright (Article 5) |
| `gov-5467278-1.md` | [保障农民工工资支付条例](http://www.gov.cn/zhengce/content/2020-01/07/content_5467278.htm) | 2020-01-07 | No copyright (Article 5) |
| `gov-5467278-2.md` | [保障农民工工资支付条例](http://www.gov.cn/zhengce/content/2020-01/07/content_5467278.htm) | 2020-01-07 | No copyright (Article 5) |
| `gov-5631671-1.md` | [关键信息基础设施安全保护条例](http://www.gov.cn/zhengce/content/2021-08/17/content_5631671.htm) | 2021-08-17 | No copyright (Article 5) |

## Technical docs (20 files from 4 repos)

| file | source | commit date | license | path |
| --- | --- | --- | --- | --- |
| `rocketmq__docs_cn_Deployment-1.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/Deployment.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/Deployment.md` |
| `rocketmq__docs_cn_FAQ-1.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/FAQ.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/FAQ.md` |
| `rocketmq__docs_cn_RocketMQ_Example-1.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/RocketMQ_Example.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/RocketMQ_Example.md` |
| `rocketmq__docs_cn_RocketMQ_Example-2.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/RocketMQ_Example.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/RocketMQ_Example.md` |
| `rocketmq__docs_cn_RocketMQ_Example-3.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/RocketMQ_Example.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/RocketMQ_Example.md` |
| `rocketmq__docs_cn_RocketMQ_Example-4.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/RocketMQ_Example.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/RocketMQ_Example.md` |
| `rocketmq__docs_cn_RocketMQ_Example-5.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/RocketMQ_Example.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/RocketMQ_Example.md` |
| `rocketmq__docs_cn_acl_user_guide-1.md` | [apache/rocketmq](https://github.com/apache/rocketmq/blob/9f9b1091722189eedcf07a4dfdaa4e2f061385d3/docs/cn/acl/user_guide.md) `9f9b10917221` | 2021-12-30 | Apache-2.0 | `docs/cn/acl/user_guide.md` |
| `shardingsphere__docs_document_content_features_sharding__index.cn-1.md` | [apache/shardingsphere](https://github.com/apache/shardingsphere/blob/2be339c55b09c626a7cfacea02c9bd982fe2b1ce/docs/document/content/features/sharding/_index.cn.md) `2be339c55b09` | 2021-12-31 | Apache-2.0 | `docs/document/content/features/sharding/_index.cn.md` |
| `shardingsphere__docs_document_content_features_sharding_concept_key-generator.cn-1.md` | [apache/shardingsphere](https://github.com/apache/shardingsphere/blob/2be339c55b09c626a7cfacea02c9bd982fe2b1ce/docs/document/content/features/sharding/concept/key-generator.cn.md) `2be339c55b09` | 2021-12-31 | Apache-2.0 | `docs/document/content/features/sharding/concept/key-generator.cn.md` |
| `shardingsphere__docs_document_content_features_transaction__index.cn-1.md` | [apache/shardingsphere](https://github.com/apache/shardingsphere/blob/2be339c55b09c626a7cfacea02c9bd982fe2b1ce/docs/document/content/features/transaction/_index.cn.md) `2be339c55b09` | 2021-12-31 | Apache-2.0 | `docs/document/content/features/transaction/_index.cn.md` |
| `shardingsphere__docs_document_content_overview__index.cn-1.md` | [apache/shardingsphere](https://github.com/apache/shardingsphere/blob/2be339c55b09c626a7cfacea02c9bd982fe2b1ce/docs/document/content/overview/_index.cn.md) `2be339c55b09` | 2021-12-31 | Apache-2.0 | `docs/document/content/overview/_index.cn.md` |
| `dubbo-website__content_zh_docs_Introduction-1.md` | [apache/dubbo-website](https://github.com/apache/dubbo-website/blob/aa2d0db1325d45de80a63b8f24a62491a89aee92/content/zh/docs/Introduction.md) `aa2d0db1325d` | 2021-12-30 | Apache-2.0 | `content/zh/docs/Introduction.md` |
| `dubbo-website__content_zh_docs_advanced_fault-tolerent-strategy-1.md` | [apache/dubbo-website](https://github.com/apache/dubbo-website/blob/aa2d0db1325d45de80a63b8f24a62491a89aee92/content/zh/docs/advanced/fault-tolerent-strategy.md) `aa2d0db1325d` | 2021-12-30 | Apache-2.0 | `content/zh/docs/advanced/fault-tolerent-strategy.md` |
| `dubbo-website__content_zh_docs_advanced_loadbalance-1.md` | [apache/dubbo-website](https://github.com/apache/dubbo-website/blob/aa2d0db1325d45de80a63b8f24a62491a89aee92/content/zh/docs/advanced/loadbalance.md) `aa2d0db1325d` | 2021-12-30 | Apache-2.0 | `content/zh/docs/advanced/loadbalance.md` |
| `dubbo-website__content_zh_docs_advanced_migration-invoker-1.md` | [apache/dubbo-website](https://github.com/apache/dubbo-website/blob/aa2d0db1325d45de80a63b8f24a62491a89aee92/content/zh/docs/advanced/migration-invoker.md) `aa2d0db1325d` | 2021-12-30 | Apache-2.0 | `content/zh/docs/advanced/migration-invoker.md` |
| `docs-next-zh-cn__src_guide_a11y-basics-1.md` | [vuejs/docs-next-zh-cn](https://github.com/vuejs/docs-next-zh-cn/blob/ffb83ca1bd1a39f1e534b8984ed4ebac9a27910e/src/guide/a11y-basics.md) `ffb83ca1bd1a` | 2021-12-30 | MIT | `src/guide/a11y-basics.md` |
| `docs-next-zh-cn__src_guide_a11y-semantics-1.md` | [vuejs/docs-next-zh-cn](https://github.com/vuejs/docs-next-zh-cn/blob/ffb83ca1bd1a39f1e534b8984ed4ebac9a27910e/src/guide/a11y-semantics.md) `ffb83ca1bd1a` | 2021-12-30 | MIT | `src/guide/a11y-semantics.md` |
| `docs-next-zh-cn__src_guide_change-detection-1.md` | [vuejs/docs-next-zh-cn](https://github.com/vuejs/docs-next-zh-cn/blob/ffb83ca1bd1a39f1e534b8984ed4ebac9a27910e/src/guide/change-detection.md) `ffb83ca1bd1a` | 2021-12-30 | MIT | `src/guide/change-detection.md` |
| `docs-next-zh-cn__src_guide_class-and-style-1.md` | [vuejs/docs-next-zh-cn](https://github.com/vuejs/docs-next-zh-cn/blob/ffb83ca1bd1a39f1e534b8984ed4ebac9a27910e/src/guide/class-and-style.md) `ffb83ca1bd1a` | 2021-12-30 | MIT | `src/guide/class-and-style.md` |
