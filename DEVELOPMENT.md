# PassMix 开发需求与实施计划

## 1. 首版目标

PassMix 是一个多语言的护照排行榜。用户选中一本护照后，可以查看它能严格免签进入多少个国家及地区，再通过目的地筛选和指标加权查看名次变化。地图和双护照对比解释具体差异，免签模拟用于查看单个目的地的入境政策变化会如何影响排名。

本文汇总首版需求及验收口径。早期产品构想和原始样例见 [PassMix.md](PassMix.md)。

## 2. 界面与操作

### 语言与用词

| 语言 | 界面显示 | 语言代码 |
| --- | --- | --- |
| 英文（默认） | English | `en` |
| 简体中文 | 简体中文 | `zh-Hans` |
| 繁体中文 | 繁體中文 | `zh-Hant` |
| 日文 | 日本語 | `ja` |
| 韩文 | 한국어 | `ko` |
| 西班牙文 | Español | `es` |
| 法文 | Français | `fr` |
| 德文 | Deutsch | `de` |
| 意大利语 | Italiano | `it` |

- 首次访问默认使用英文。用户选定语言后，在同一浏览器记住偏好。
- 语言切换保留当前护照、对比对象、签发地和目的地筛选、榜单模式、权重及模拟状态。护照搜索支持当前语言名称、英文名称和地区代码。
- 中文界面统一使用「国家及地区」，英文统一使用 **Countries and territories**。标题、地图图例、筛选项、计数说明和分享内容均沿用各语言的对应术语。中文统计说明可写为「按独立适用入境规定的目的地计数」。

### 排行、地图和对比

| 操作 | 预期行为 |
| --- | --- |
| 选护照 | 固定显示所选护照的名次、严格免签数量、待核实数量和快照日期。调权或重排后仍能看到这份摘要。 |
| 切榜单 | 默认进入严格免签榜。加入有效加权指标后进入个性化榜。启用额外入境类别后使用「可达目的地榜」，并列出已启用的类别及严格免签数量。 |
| 点表头 | 按名称、免签数、综合分或显示的指标覆盖率升降序排列。名次列沿用当前榜单的正式名次。 |
| 筛签发地 | 只筛选显示的护照，沿用当前目的地范围内的全榜名次。 |
| 筛目的地 | 重算统计分母、所有护照的得分和名次。标题显示当前目的地范围。 |
| 切换视图 | 排行表、地图、双护照对比共用选项、数据快照和计算结果。 |
| 比较两本护照 | 展示双方共同符合条件、只有甲符合、只有乙符合，以及双方均不符合的目的地。涉及待核实状态的目的地单列。默认条件为严格免签，切换扩展模式后明确显示当前条件。 |
| 查看分差 | 展示总分差、各指标分差和目的地贡献。用同一分数公式算每个目的地的贡献，并支持按贡献排序。 |
| 重置 | 重置权重回到纯数量排名。退出免签模拟时恢复模拟前的筛选、加权和计算结果。 |

手机端须支持选护照、筛选、调权、查看分差和重置。入境类别同时使用文字或图标，便于在地图和列表中辨认。

## 3. 统计与评分规则

### 目的地与入境类别

- 以普通护照持有人单独使用该护照短期旅游为比较口径。每个独立适用入境规定的目的地绑定一个稳定代码。同一入境范围的别名或地图分块共享代码，每个代码只计一次。各自适用入境规定的目的地可以分别计数，即使当前规则相同。
- 严格免签指无需提前申请签证或旅行授权即可免签入境。显示可停留天数和适用条件。电子旅行授权（eTA）、落地签、电子签和事先办签分别记录，可在扩展模式中选择纳入。仅限过境或须持第三方签证、居留许可等情形单列条件。
- 缺失、冲突或过期待核实的记录标为「待核实」，保留来源与状态原因。待核实项不加入可达分子，也不归为必须办签。
- 所有护照共用筛选后的目的地分母。签发地对应的本地入境单元可在公共分母中，但不能计入该护照的可达分子。范围为空时提示调整筛选。若范围仅剩某护照的本地入境单元，该护照显示「本地入境不适用」并退出该范围的排名。

### 数量榜与个性化榜

默认按严格免签数量降序排列。用户最多选择 **三项附加指标**，每项系数 **0–1**，步长 **0.1**，可以分别调整。首批指标为幸福评分覆盖率、GDP 覆盖率、人口覆盖率。每项可查看相应的指标榜，加权时使用实际覆盖率。

设 `D` 为筛选后的目的地集合，`F` 为目前所选入境类别下某本护照满足条件的目的地集合。默认 `F` 仅包括严格免签目的地。以下权重和指标都按本次选择计算。

| 指标 | 计算方式 |
| --- | --- |
| 数量覆盖率 `C` | `F` 的目的地数量 ÷ `D` 的目的地数量。 |
| 幸福评分覆盖率 | `F` 的原始幸福评分之和 ÷ `D` 的原始幸福评分之和。 |
| GDP 覆盖率 | `F` 的名义 GDP 之和 ÷ `D` 的名义 GDP 之和。一个快照内采用统一年份和币种。 |
| 人口覆盖率 | `F` 的人口之和 ÷ `D` 的人口之和。一个快照内注明统一的统计期或口径。 |

数量项的基础系数固定为 `1`。各项输入按相对权重归一化，用户可在界面看到实际百分比。`w` 为用户设置的有效系数，`M` 为对应指标覆盖率。

```text
综合分 = 100 × (C + Σ(w × M)) ÷ (1 + Σw)
```

- 只选 GDP 并设为 `1.0` 时，数量和 GDP 各占 50%。三项均为 `1.0` 时，数量和三项指标各占 25%。所有附加系数为零时回到当前入境类别的纯数量排名。
- 某指标缺失时，其分子和分母仅汇总有该项数据的目的地，并显示覆盖情况，例如「有数据 87/100」。该指标分母为零时禁用它，公式只使用剩余有效系数，数量计数照常计算。
- 个性化榜按舍入前的综合分排名，界面保留两位小数。数量榜按原始数量排名。同分使用 `1、1、3` 的并列规则，并列组内按稳定代码排序。
- 扩展模式下，数量项和各覆盖率使用启用类别所确定的 `F`。严格免签数量继续单独显示。分差解释使用同一分母、同一组有效权重和同一套入境条件。
- 草案中的三个预设按新系数录入。「说走就走」将附加系数归零，「幸福之旅」将幸福评分设为 `1.0`，「经济版图」将 GDP 设为 `1.0`。各预设清零其他附加系数。

### 免签模拟

用户在地图或列表上为所选护照点选一个纳入当前目的地范围的单元，模拟其成为严格免签后查看分数和名次的变化。模拟期间明确显示「模拟」并标出被修改的目的地。计算使用临时状态，退出模拟恢复原结果，本地入境和已严格免签的目的地无需模拟。

## 4. 分享与版本

- 分享链接保存所选护照、对比对象、签发地和目的地筛选、榜单模式、已启用的入境类别、加权指标和系数，以及数据快照版本与评分规则版本。
- 默认分享真实榜单。用户可通过独立的「分享模拟」入口加入模拟目的地。打开模拟链接时明确显示模拟状态。
- 历史快照自发布之日起公开保留 **1 个月**。当前有效快照作为网站使用的版本持续保留，直到成功发布新版；仍在保留期的历史快照可由分享链接访问。
- 原快照或原计算规则不可用时，页面说明链接无法按原版本复现，并提供「用最新数据重新计算」按钮。用户主动选择后再加载最新结果。

## 5. 数据契约与发布

### 网站读取的文件

| 文件 | 最少字段 |
| --- | --- |
| `destinations.json` | 稳定地区代码、九种语言名称、所属区域、统计类型、是否可作为签发地或旅行目的地、本地入境对应关系。 |
| `access.json` | 签发地、目的地、入境类别、最长停留期及其单位、条件、来源链接、生效日、失效日、核验日期、待核实原因。 |
| `indicators.json` | 目的地、指标名、数值、单位、年份或统计期、来源、缺失原因。 |
| `manifest.json` | 数据格式版本、快照版本、发布日期、统计范围、计算规则版本、数据使用说明，以及该快照对应的文件路径。 |
| `map.json`（可选） | 按目的地代码标记的 GeoJSON 面与多面，可附标注坐标。地图缺少图形时仍可通过目的地列表查看入境规则。 |

### 采集和数据质量

1. 先定义 JSON 契约和校验规则，用虚构数据开发。为各数据源建立独立适配器，把 API、CSV 或其他输入转换成同一格式，浏览器只读取本站公开快照。
2. 发布前校验必填字段、地区代码、入境类别、指标单位与统计期、重复记录及引用关系。根据快照统计日期确定政策是否生效或过期。统计范围内缺失或有冲突的入境关系进入待核实状态。
3. 接入真实来源前确定首发签发地及目的地清单、代码和地图映射、签证来源取舍与核验期限，并核实签证政策、GDP、幸福评分和人口数据的来源及再发布许可。
4. 网站公开统计范围、快照日期和指标覆盖情况。入境明细附核验日期与来源链接，方便用户查阅最新入境要求。

### 部署和数据更新

- GitHub 管理代码，GitHub Actions 执行测试、构建和部署，GitHub Pages 托管静态站和公开快照。计算和模拟在浏览器内完成，首版无需登录或数据库。页面、语言包、地图和数据文件均按站点项目路径加载。
- 主分支通过测试后部署网站及经校验的快照。数据更新使用独立工作流，按月运行并支持手动触发。整套新快照校验成功后再将其设为当前版本。采集或校验失败时工作流报错，网站继续提供上一版有效快照并显示其实际日期。
- 采集密钥只在工作流中使用。网站无需收集护照号码或证件照片。

#### 配置数据输入

`sources/example/config.json` 是可运行的虚构数据配置。`sources` 为 `destinations`、`access`、`indicators` 分别选择适配器，也可提供可选的 `map`。同一快照可以混用 CSV 和 API。`scope`、`usage` 和 `fictional` 分别声明统计范围、使用说明和是否为虚构数据。`asOf` 采用指定的核验基准日期，也可以通过 API 读取该日期。

CSV 适配器读取 UTF-8 文件，相对路径从配置文件所在目录解析。示例 CSV 的表头定义了可导入字段。名称字段使用 `name_en`、`name_zh-Hans` 等表头，停留期使用 `stayAmount` 和 `stayUnit`，可空字段留空。API 适配器读取 JSON 数组或通过 `select` 选择响应中的数组。`columns` 将示例 CSV 表头映射到 API 的点分路径，`defaults` 提供该数据源通用的指标代码、单位和公开来源链接。同一数据表可以用源配置数组合并多路数据。API 还可以直接提供快照格式的记录，包括 `names` 和 `stay` 对象。

```json
{
  "type": "api",
  "url": "https://api.example.invalid/indicators",
  "select": "data.records",
  "tokenEnv": "PASSMIX_API_TOKEN",
  "columns": {
    "destination": "area.code",
    "indicator": "metric",
    "value": "value",
    "unit": "unit",
    "period": "year",
    "source": "publicSourceUrl",
    "reason": "missingReason"
  }
}
```

`tokenEnv` 指定保存 Bearer 令牌的环境变量名。真实配置中的记录来源字段应指向可以公开访问的核验页面。三个主数据表的空响应视为采集失败。个别缺失的记录仍按待核实或指标缺失处理。无法兼容的同时有效入境政策归为待核实并保留来源，完全重复的记录和非法引用使校验失败。

#### 本地发布和构建

```powershell
node --test
node scripts/update-data.js
node scripts/build-site.js
```

数据更新会在写入前完成候选快照校验，完整写入新的版本目录后再原子替换 `data/latest.json`。相同内容沿用当前版本和日期。已过期的非当前归档会在数据更新时清理。构建命令默认将网站产物写入新的系统临时目录并打印路径，也可传入一个空输出目录。部署产物包含网页、浏览器模块、当前快照和仍在保留期内的历史快照。

#### GitHub Actions 和 Pages

在 GitHub 仓库的 **Settings → Pages → Build and deployment** 将 Source 设为 **GitHub Actions**，默认分支使用 `main`。`pages.yml` 在推送至 `main`、手动运行和每日定时运行时测试、构建并部署。Pull request 只运行测试和构建。每日构建用于在保留期结束后从 Pages 产物中移除旧快照。 [GitHub Pages 自定义工作流文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

`update-data.yml` 在每月 1 日 UTC 04:17 或手动运行时采集并校验数据。只有候选快照和网站产物均通过检查后才向默认分支提交数据，再显式触发 Pages 工作流。用于提交的工作流令牌需要默认分支的写入权限。采集或校验失败时不提交更新，已上线的站点与快照继续可用。 [GitHub Actions 工作流触发文档](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)

默认使用 [亚洲与欧洲扩围配置](sources/asia-europe/config.json)。仓库变量 `PASSMIX_SOURCE_CONFIG` 可指向其他审定配置。需要 API 身份验证时，在仓库的 Actions secrets 中设置 `PASSMIX_API_TOKEN`。采集配置、原始输入和密钥均不进入 Pages 产物。

### 首发数据核验

入境规则于 **2026-12-27** 核验。首发覆盖 **12 个护照签发地、5 个目的地、55 条跨境入境关系**。比较普通护照持有人乘民航短期旅游的适用规则，使用一本护照，持第三方签证或居留许可的例外不计入。居住地影响申请渠道时，以居住在护照签发地为基准。签发地本地入境不计进对应护照的可达分子。

- **签发地**包括澳大利亚、加拿大、德国、法国、英国、印度、爱尔兰、日本、韩国、新西兰、新加坡和美国。
- **目的地**包括加拿大、英国、日本、新西兰和美国。英国护照按 British citizen 类别核验。澳大利亚公民赴新西兰时通常在入境口岸获发 Australian Resident Visa，榜单将该入境路径归为落地签。新西兰普通免签计划下需要提前取得 NZeTA 的路径归为电子旅行授权。 [新西兰移民局入境说明](https://www.immigration.govt.nz/visas/visa-waiver-visitor-visa/)

| 数据 | 核验口径与再发布条件 | 官方来源 |
| --- | --- | --- |
| 加拿大入境规则 | 使用联邦法规第 7、7.1、183、190 条及附表 1.1，依《联邦法律复制令》核对并注明为独立整理。加拿大移民部门列表用于交叉核验。 | [联邦法规](https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/FullText.html) · [联邦法律复制令](https://laws-lois.justice.gc.ca/eng/regulations/SI-97-5/page-1.html?txthl=due+diligence) · [加拿大移民部门列表](https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/entry-requirements-country.html) |
| 日本入境规则 | 使用日本外务省短期免签和 eVISA 条目，按 Public Data License 1.0 署名。印度签发地的电子签证记录采用居住在印度、单次短期旅游的口径。 | [短期免签](https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html) · [JAPAN eVISA](https://www.mofa.go.jp/j_info/visit/visa/visaonline.html) · [外务省使用条款](https://www.mofa.go.jp/about/legalmatters.html) |
| 新西兰入境规则 | 使用移民局的免签、NZeTA、Visitor Visa 和澳大利亚居民签证说明。按 CC BY 3.0 NZ 归属新西兰王室及移民局所属部门。 | [免签清单](https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/) · [版权条款](https://www.immigration.govt.nz/about-us/about-this-site/copyright/) |
| 英国入境规则 | 使用 Home Office 的 ETA 与访客签证清单和共同旅行区指引，按 OGL v3.0 署名。 | [ETA 清单](https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-eta-national-list) · [签证清单](https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list) · [共同旅行区](https://www.gov.uk/government/publications/common-travel-area-guidance/common-travel-area-guidance) · [GOV.UK 使用条款](https://www.gov.uk/help/terms-conditions) |
| 美国入境规则 | 使用美国国务院领事事务局公共领域资料，核对 ESTA、加拿大公民及访客签证规则，公开注明来源。 | [免签计划](https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visa-waiver-program.html) · [加拿大公民](https://travel.state.gov/content/travel/en/us-visas/tourism-visit/citizens-of-canada-and-bermuda.html) · [访客签证](https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html) · [版权条款](https://travel.state.gov/content/travel/en/copyright-disclaimer.html) |
| GDP 和人口 | 采用世界银行 WDI 的 **2025 年当年美元名义 GDP**和**2025 年总人口**，使用 API 的 `NY.GDP.MKTP.CD` 和 `SP.POP.TOTL`。首发读取的两项 API 元数据更新日期均为 2026-12-16。按 CC BY 4.0 及世界银行附加条款署名。 | [GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [人口](https://data.worldbank.org/indicator/SP.POP.TOTL) · [世界银行使用条款](https://data.worldbank.org/summary-terms-of-use) |
| 幸福评分 | 采用《世界幸福报告 2026》图 2.1 的 **2023–2025 年生活评价均值**，使用五个目的地的公开原始分数，按 CC BY 4.0 署名。 | [图 2.1 数据表](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [报告数据再用条款](https://www.worldhappiness.report/data-sharing/) |
| 地图 | 从 Natural Earth v5.1.2 公开领域的 1:110m 数据筛选五个目的地，坐标保留五位小数。地理图形用于定位，入境类别来自政策表。 | [地图数据](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_admin_0_countries.geojson) · [地图再用条款](https://www.naturalearthdata.com/about/terms-of-use/) |

首发配置启用完整性校验。任一跨境入境记录或任一目的地指标缺失时，候选快照不发布。后续数据工作流可抓取同一统计年度的 WDI 修订值。入境政策和幸福评分来源更新后，须先复核相应 CSV 和核验日期，指标自动更新不会改变政策核验日期。发布版的覆盖说明和来源署名随快照一起提供。

### 第一次扩围核验

2026-12-27 核验后，覆盖扩大到 **18 个签发地、7 个目的地、119 条跨境入境关系**。签发地新增西班牙、芬兰、意大利、墨西哥、荷兰和瑞典。目的地新增澳大利亚和爱尔兰。仍采用普通护照乘民航短期旅游口径，护照本地入境不计入，单独依赖签证历史或第三方许可的路径不计入基准类别。

| 核验项目 | 分类和再利用约定 | 官方来源 |
| --- | --- | --- |
| 澳大利亚入境 | 有 eVisitor 651 路径的本次欧洲签发地归入电子签。加拿大、日本、韩国、新加坡和美国采用 ETA 601 路径。新西兰公民的 SCV 444 通常在口岸获发，归入落地签。印度和墨西哥使用 Visitor 600 事先办签。按内政部 CC BY 3.0 Australia 条款署名。 | [澳大利亚入境总览](https://immi.homeaffairs.gov.au/entering-and-leaving-australia/entering-australia/can-i-go-to-australia) · [eVisitor 651](https://www.legislation.gov.au/F2023L01264/latest/details) · [ETA 601](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601) · [内政部使用条款](https://www.homeaffairs.gov.au/access-and-accountability/using-our-website/copyright-and-disclaimer) |
| 爱尔兰入境 | 依签证令附表 1 及 2026 年修订交叉核对。本次范围内印度适用事先办签，其余非本地签发地均可免签前往。欧盟和英国适用相应入境权利，其余免签短期访问通常在口岸获批最长 90 天。法令按爱尔兰议会开放数据 PSI 许可署名，停留规则按移民部门再使用条款署名。 | [签证令附表](https://www.irishstatutebook.ie/eli/2024/si/335/made/en/print) · [2026 年修订](https://www.irishstatutebook.ie/eli/2026/si/242/made/en/print) · [法令开放数据条款](https://www.irishstatutebook.ie/eli/open-data.html) · [访客停留说明](https://www.irishimmigration.ie/extension-of-visitor-permission/) · [移民部门再使用条款](https://www.irishimmigration.ie/immigration-service-delivery-isd-online-terms-and-conditions/) |
| 新增签发地赴原有五个目的地 | 再核对原有目的地的官方名单。墨西哥赴加拿大的 eTA 例外依赖符合条件的加拿大签证历史或有效美国非移民签证，因此基准归为事先办签。墨西哥赴日本的初次免签停留按 90 天记录。 | [加拿大 eTA 例外](https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/eligibility/eta-x.html) · [日本免签名单](https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html) · [新西兰名单](https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/) · [英国 ETA 名单](https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-eta-national-list) · [美国免签计划](https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visa-waiver-program.html) |
| 两个新目的地的指标与地图 | 七个目的地均有 WDI 2025 年名义 GDP 和人口，以及 WHR 2026 的 2023–2025 年生活评价。新增幸福评分澳大利亚为 6.916，爱尔兰为 6.928。地图使用同版 Natural Earth 的公开领域几何。 | [世界银行 GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [世界银行人口](https://data.worldbank.org/indicator/SP.POP.TOTL) · [世界银行再使用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据与许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/) |

扩围配置读取首发已核验的 55 条关系，再合并 64 条新增关系。候选校验要求七个目的地的三项指标齐全，覆盖范围内的任何缺失都会使候选不发布。首发分享链接在历史保留期内继续使用原来的 12 个签发地和 5 个目的地计算。

### 亚洲与欧洲扩围核验

2026-12-27 核验后，试点扩大到 **24 个签发地、9 个目的地、207 条跨境入境关系**。签发地新增奥地利、捷克、葡萄牙、马来西亚、菲律宾和泰国。目的地新增德国和韩国。德国是本版唯一计入的申根目的地。新版统一比较 18–64 岁旅客持一本普通护照搭乘民航作短期个人旅游的规则，第三方签证或居留许可、特定跟团项目以及特殊区域入境例外不纳入基准。前两版继续按其各自快照计算。

| 核验项目 | 口径与再利用约定 | 官方来源 |
| --- | --- | --- |
| 德国入境 | 欧盟护照适用自由流动入境规则。非欧盟护照按欧盟签证条例附件 I、II 分类，短停通常按申根区域滚动 180 天内累计 90 天核算。核验日欧盟官网显示 ETIAS 尚未运行。归类使用 EUR-Lex 的 CC BY 4.0 合并法规文本，德国联邦外交部名单和欧盟 ETIAS 公告用于交叉核对。 | [欧盟签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [欧盟自由流动指令](https://eur-lex.europa.eu/eli/dir/2004/38/2004-04-30/eng) · [德国签证名单](https://www.auswaertiges-amt.de/de/service/visa-und-aufenthalt/staatenliste-zur-visumpflicht/207820) · [ETIAS 状态](https://travel-europe.europa.eu/en/etias/faq) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) |
| 韩国入境 | 按韩国外交部的免签及停留资料分类。捷克、爱尔兰和葡萄牙分别通过驻外使领馆核对 K-ETA 临时豁免，适用豁免延续至 2027-12-31。墨西哥、马来西亚和泰国的本版基准路径需要 K-ETA，印度和菲律宾按常规旅游入境需事先办签。韩国外交部拥有权利的资料按 KOGL 第 1 型署名，K-ETA 官方公告用于核验期限。 | [免签期限](https://overseas.mofa.go.kr/at-en/wpge/m_8372/contents.do) · [豁免延期公告](https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&locale=EN) · [捷克使馆说明](https://mzv.gov.cz/seoul/cz/viza_a_konzularni_informace/konzularni_informace/prodlouzeni_vyjimky_z_povinnosti_ziskat.html) · [韩国驻爱尔兰使馆](https://www.mofa.go.kr/ie-en/brd/m_23773/view.do?seq=761699) · [韩国驻葡萄牙使馆](https://overseas.mofa.go.kr/pt-pt/brd/m_24371/view.do?page=1&seq=7) · [外交部再用政策](https://www.mofa.go.kr/www/wpge/m_4190/contents.do) |
| 新增签发地赴原有七个目的地 | 复核各目的地现行名单。马来西亚、菲律宾和泰国赴加拿大的 eTA 例外取决于符合条件的加拿大签证历史或有效美国非移民签证，基准为事先办签。泰国赴日本的电子护照免签期为 15 天。菲律宾赴日本按独立旅游记录为事先办签，指定跟团 eVISA 路径另属特定情形。 | [加拿大 eTA 例外](https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/eligibility/eta-x.html) · [日本免签规则](https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html) · [日本 eVISA 范围](https://www.mofa.go.jp/j_info/visit/visa/visaonline.html) |
| 两个新目的地的指标与地图 | 九个目的地均有 WDI 2025 年名义 GDP 和人口，以及 WHR 2026 公布的 2023–2025 年生活评价。德国、韩国幸福评分分别为 6.882 和 6.040。GDP 与人口使用世界银行 CC BY 4.0 及附加条款，幸福评分使用报告 CC BY 4.0。地图仍来自同版 Natural Earth 的公共领域几何。 | [世界银行 GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [世界银行人口](https://data.worldbank.org/indicator/SP.POP.TOTL) · [再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据与许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/) |

亚洲与欧洲扩围配置合并前两版的 119 条入境关系与本次 88 条新增关系，并校验九个目的地的 27 项指标。政府公告日期和规则变更会影响签证分类。复核后应更新入境表和核验日期，再发布带新版本号的快照。

### 香港特别行政区与奥地利扩围核验

2026-12-27 核验后，覆盖范围增加到 **28 个护照签发地、11 个旅行目的地、297 条跨境入境关系**。目的地新增香港特别行政区和奥地利，签发地新增香港特别行政区、丹麦、挪威和瑞士。新增 90 条入境关系及 6 项指标。比较口径仍为 18–64 岁旅客持一本普通护照搭乘民航作短期个人旅游。

| 核验项目 | 口径与再利用约定 | 官方来源 |
| --- | --- | --- |
| 香港特别行政区入境 | 从入境事务处开放 CSV 提取停留期限，并核对公开入境指引。印度普通护照须成功完成网上预办入境登记，停留期可至 14 天，榜单归为电子旅行授权。菲律宾普通护照免签 14 天，泰国普通护照免签 30 天，英国公民护照免签 180 天。根据 DATA.GOV.HK 1.2 版条款标注数据出处及香港特别行政区政府对源数据的权利。 | [入境开放 CSV](https://data.gov.hk/en-data/dataset/hk-immd-set4-visit-visa-entry-permit-requirements-hksar) · [印度护照预办入境登记](https://www.immd.gov.hk/eng/services/visas/pre-arrival_registration_for_indian_nationals.html) · [开放数据使用条款](https://data.gov.hk/en/terms-and-conditions) |
| 奥地利入境 | 欧盟、欧洲经济区及瑞士护照按自由流动条款归类。其他护照按欧盟签证条例及奥地利官方指引分类。奥地利和德国各自是榜单目的地，适用申根短停限额的旅客须合并计算 180 天内 90 天的停留额度。核验日 ETIAS 仍未启用。EUR-Lex 法规按其再使用条款署名。 | [奥地利外交部签证规则](https://www.bmeia.gv.at/en/travel-stay/entrance-and-residence-in-austria/visa) · [欧盟签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [eu-LISA 的 ETIAS 进度](https://www.eulisa.europa.eu/news-and-events/news/eu-lisa-briefs-eu-home-affairs-ministers-it-systems-and-upcoming-operational) |
| 新增签发地赴原有九个目的地 | 分别核对目的地官方名单。香港特别行政区护照赴澳大利亚使用 ETA，赴美国短期旅游须事先办签，赴新西兰按在香港居住的持照人路径记录。韩国官方临时 K-ETA 豁免延续至 2027-12-31，四个新增签发地均已核对。 | [澳大利亚 ETA](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601) · [美国签证豁免名单](https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visa-waiver-program.html) · [新西兰签证豁免](https://www.immigration.govt.nz/visas/visa-waiver-visitor-visa/) · [韩国豁免延期公告](https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&locale=EN) · [驻瑞士韩国使馆](https://down.mofa.go.kr/ch-ko/brd/m_8037/view.do?seq=1346957) |
| 指标和地图 | 11 个目的地均列有世界银行 WDI 2025 年名义 GDP 和人口，以及 WHR 2026 的 2023–2025 年生活评价。奥地利与香港特别行政区幸福评分分别为 6.845 和 5.569。世界银行数据按 CC BY 4.0 及其附加条款、WHR 数据按 CC BY 4.0 署名。地图取自 Natural Earth v5.1.2 的公共领域几何，香港特别行政区使用 1:50m Map Units 图层以保留边界。 | [GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [人口](https://data.worldbank.org/indicator/SP.POP.TOTL) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据与许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/) |

### 泰国、法国与新加坡核验

2026-12-27 核验后，覆盖 **32 个护照签发地、13 个旅行目的地、403 条跨境入境关系**。本轮新增泰国及法国两个目的地，法国入境和地图范围为其欧洲领土。新增签发地为亚洲的文莱、印度尼西亚及欧洲的比利时、波兰。比较口径为 18–64 岁旅客持一本普通护照搭乘民航作短期个人旅游。

| 核验项目 | 口径与再发布依据 | 官方来源 |
| --- | --- | --- |
| 泰国入境 | 采用 2026-09-15 生效的内政部公告。印度等本版签发地按新名单免签 30 天。香港特别行政区及韩国分别按双边安排免签 30 天和 90 天。墨西哥普通护照须事先申请旅游电子签，获准入境可停留最多 60 天。TDAC 是入境信息申报，免签类别仍按是否需要预先获批的旅行许可判断。泰国《著作权法》第 7 条将法规、政府公告等列入不受著作权保护的范围，快照记录的是按官方政策归类的条件。 | [30 天免签公报](https://ratchakitcha.soc.go.th/documents/128703.pdf) · [旧 60 天免签废止公报](https://ratchakitcha.soc.go.th/documents/128702.pdf) · [双边安排](https://helsinki.thaiembassy.org/en/publicservice/new-visa-exemption-and-visa-on-arrival-voa-to-thailand) · [泰国驻墨西哥使馆](https://mexico.thaiembassy.org/en/publicservice/visa?cate=641d1920928a6a39d7426b63) · [泰国著作权法](https://www.ipthailand.go.th/images/26669/2566/laws/COPYRIGHT%20ACT%20B.E.%202537%20%281994%29.pdf#page=5) |
| 法国入境和地图 | 目的地覆盖法国欧洲领土。法国与奥地利、德国分别是榜单目的地，受申根短停限额的旅客共用滚动 180 天内累计 90 天的额度。使用 EUR-Lex 合并法规并按 CC BY 4.0 署名。法国地图使用 Natural Earth 的 1:50m Map Units 法国欧洲领土图形，代码仍为 FRA。 | [France-Visas 范围说明](https://france-visas.gouv.fr/en/faq) · [欧盟签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再使用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 的公共领域条款](https://www.naturalearthdata.com/about/terms-of-use/) |
| 新加坡核验结果 | 2025 年 GDP、人口及 2023–2025 年幸福评分均可核验。ICA 公布的签证适用名单受其网站再发布条款约束。Singapore Statutes Online 第 13 条允许在规定条件下再利用立法文本。《移民法》第 9B 条将免签地交由部长批准，已核对的法令及开放目录未提供本版全覆盖所需的普通护照名单。本版保留新加坡作为护照签发地。 | [ICA 入境签证名单](https://www.ica.gov.sg/information-and-e-services/entry-and-departure/entering-singapore/visa-guidelines/apply-for-an-entry-visa) · [ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [《移民法》第 9B 条](https://sso.agc.gov.sg/Act/IA1959?ProvIds=P12A-) · [立法文本再用条款](https://sso.agc.gov.sg/Terms-of-Use) · [ICA 开放数据目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29) |
| 新增签发地 | 核对各目的地官方签证或旅行授权名单。印度尼西亚普通电子护照赴日本须先登记，获准免签短停 15 天，本版归为电子旅行授权。核对比利时、波兰和文莱赴韩国的临时 K-ETA 豁免及延期。 | [日本外务省免签名单](https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html) · [日本电子护照登记指引](https://www.denpasar.id.emb-japan.go.jp/itpr_ja/11_000001_00761.html) · [韩国 K-ETA 延期](https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&locale=EN) |
| 指标及再发布 | 13 个目的地均有世界银行 WDI 2025 年名义 GDP 和人口，以及 WHR 2026 的 2023–2025 年幸福评分。泰国和法国新收录的幸福评分分别为 6.296 和 6.586。法国指标采用发布方的 France 序列，范围与欧洲领土入境口径可能不同，站点来源说明标注了该差异。世界银行按 CC BY 4.0 及附加条款、WHR 按 CC BY 4.0 署名。 | [世界银行 GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [世界银行人口](https://data.worldbank.org/indicator/SP.POP.TOTL) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据与许可](https://www.worldhappiness.report/data-sharing/) |

### 印尼、西班牙、马来西亚与新加坡核验

2026-12-27 核验后，覆盖 **36 个护照签发地、15 个旅行目的地、525 条跨境入境关系**。本轮新增印度尼西亚和西班牙两个目的地，以及越南、台湾、希腊和冰岛四个护照签发地。共补齐 122 条入境关系和 6 个指标值。统计仍按国家及地区，以 18–64 岁旅客持一本普通护照搭乘民航作短期个人旅游为基准。

| 核验项目 | 口径与再发布依据 | 官方来源 |
| --- | --- | --- |
| 印度尼西亚入境 | 将《2024 年第 95 号总统条例》的访问免签（BVK）与 B1 落地签区分。马来西亚、新加坡、越南及香港特别行政区等本版签发地属免签，停留上限为 30 天。澳大利亚、印度、西班牙等属 30 天落地签。电子落地签是可选方式，榜单按可在适用口岸现场办理的落地签分类。印尼《著作权法》第 42、43 条对法规及政府依法发布的资料有再利用依据，快照发布独立归类与摘要。 | [总统条例](https://peraturan.bpk.go.id/Details/297164/perpres-no-95-tahun-2024) · [2026 年免签名单修订](https://peraturan.bpk.go.id/Details/352503/permen-imipas-no-10-tahun-2026) · [移民总局当前名单](https://kanwilsultra.imigrasi.go.id/wna/daftar-subjek-voa-bvk-calling-visa) · [B1 办理和期限](https://jakartapusat.imigrasi.go.id/layanan/warga-negara-asing-wna/visa-republik-indonesia/b1-visa-saat-kedatangan-wisata) · [印尼著作权法](https://peraturan.bpk.go.id/Download/28018/UU%20Nomor%2028%20Tahun%202014.pdf#page=20) |
| 西班牙入境 | 依据 EUR-Lex CC BY 4.0 合并法规、西班牙领事指引及欧盟自由流动规则。针对受申根短停限制的旅客，西班牙与德国、奥地利和法国欧洲领土共用滚动 180 天内 90 天额度。核验日 ETIAS 尚未运行，单列的本地边境安排不纳入航空旅游口径。西班牙在 Natural Earth 1:50m 地图中包含加那利群岛，各地理分块共用一个目的地代码。 | [西班牙领事指引](https://www.exteriores.gob.es/Consulados/melbourne/en/ServiciosConsulares/Paginas/Consular/Condiciones-de-entrada-en-Espana.aspx) · [欧盟签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [ETIAS 状态](https://travel-europe.europa.eu/en/etias/not-operational) · [地图公共领域条款](https://www.naturalearthdata.com/about/terms-of-use/) |
| 新加坡复核 | 核对 ICA 开放数据目录、ICA 网站条款和新加坡立法资料。《2026 年签证豁免令》S 441/2026 第 2 条将第 9B(2) 条下已获部长批准的普通护照另行处理，其附表适用于列明的特定护照或身份。该法令提供部分豁免依据，仍未找到能按开放许可再发布的完整普通护照适用名单。继续保留新加坡的护照签发地记录。 | [S 441/2026](https://sso.agc.gov.sg/SL-Supp/S441-2026/Published/20260630?DocDate=20260630&ViewType=Pdf) · [新加坡立法再用条款](https://sso.agc.gov.sg/Terms-of-Use) · [ICA 网站条款](https://www.ica.gov.sg/terms-of-use) · [ICA 开放目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29) |
| 马来西亚复核 | 移民局有官方的签证适用页面，世界银行与 WHR 有所需指标。马来西亚开放数据目录中的移民局数据包括入境人数和护照签发统计。本轮未找到明确许可再发布的普通护照签证适用名单，马来西亚继续作为护照签发地。 | [移民局签证要求](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [开放数据目录](https://data.gov.my/data-catalogue/datasets) · [开放数据许可适用范围](https://developer.data.gov.my/faq) |
| 新增护照签发地 | 台湾依旅行证件单列为地区。用含身分证号码的普通护照核对申根、日本等免签路径，赴香港特别行政区按符合条件的台湾居民预办登记路径记录。越南护照赴日本的指定跟团电子签与独立旅游分别适用不同规则，基准归为事先办签。 | [香港预办入境登记](https://www.immd.gov.hk/eng/services/visas/pre-arrival_registration_for_taiwan_residents.html) · [日本免签名单](https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html) · [日本电子签适用范围](https://www.mofa.go.jp/j_info/visit/visa/visaonline.html) |
| 指标 | 15 个目的地均有 WDI 2025 年名义 GDP 和人口，以及 WHR 2026 的 2023–2025 年幸福评分。西班牙为 6.540，印度尼西亚为 5.617。按世界银行 CC BY 4.0 及附加条款和 WHR CC BY 4.0 署名。 | [世界银行 GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [世界银行人口](https://data.worldbank.org/indicator/SP.POP.TOTL) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据与许可](https://www.worldhappiness.report/data-sharing/) |

### 越南、台湾、意大利扩围与新加坡、马来西亚复核

2026-12-27 核验后，覆盖 **40 个护照签发地、18 个旅行目的地、702 条跨境入境关系**。新增目的地为越南、台湾及意大利，新增签发地为柬埔寨、老挝、克罗地亚和匈牙利。新增 177 条入境关系和 9 个指标值。统计按国家及地区，以 18–64 岁旅客持一本普通护照搭乘民航短期独立旅游为基准。

| 核验项目 | 口径与再发布依据 | 官方来源 |
| --- | --- | --- |
| 越南 | 按第 44 号、第 229 号决议分别核对两组 45 天免签期限。按外交部 2026 年 11 月的汇总，印度尼西亚普通护照自 2026-07-15 起按 14 天免签记录，柬埔寨和老挝按现行双边规则免签 30 天。其余适用护照按第 127 号决议和移民局电子签规则处理，电子签最长 90 天。富国岛等特别路径不进入全国基准。越南《知识产权法》第 15 条关于法规和行政文书的规定用于核对可再利用范围。 | [外交部最新名单](https://mofa.gov.vn/vi/tin-chi-tiet/chi-tiet/danh-muc-mien-thi-thuc-cua-viet-nam-voi-cac-nuoc-cap-nhat-den-thang-112026--63578-596.html) · [第 44 号决议](https://vanban.chinhphu.vn/?classid=2&docid=213057&pageid=27160) · [第 229 号决议](https://vanban.chinhphu.vn/default.aspx?docid=214878&pageid=27160) · [电子签决议](https://vanban.chinhphu.vn/?docid=208477&pageid=27160) · [电子签与期限](https://evisa.gov.vn/faq) · [知识产权法](https://vanban.chinhphu.vn/?classid=0&docid=220779&pageid=27160) |
| 台湾 | 以地区代码 TWN 单列。领事事务局开放资料用于核对 90 天、30 天及 14 天免签。文莱、菲律宾、泰国普通护照 14 天试行免签延续至 2027-07-31。符合出生地、既往入境或许可条件的香港特别行政区护照持有人可在指定口岸办理 30 天临时入境许可，归入落地签类。需要额外签证履历或参加指定旅行团的路径不进入基准。领事事务局和移民署资料按开放授权第 1 版署名。 | [签证开放数据](https://data.gov.tw/en/datasets/30753) · [试行免签公告](https://www.boca.gov.tw/cp-56-8253-ff790-2.html) · [临时入境许可](https://www.immigration.gov.tw/5385/7244/7250/7296/%E5%81%9C%E7%95%99/30156/) · [移民署再用条款](https://www.immigration.gov.tw/5475/141185/141274/180757/) |
| 意大利 | 对照意大利外交部和 EUR-Lex 的免签条例及自由流动规则，适用申根短停限额的旅客与奥地利、德国、法国欧洲领土和西班牙共用滚动 180 天内累计 90 天的限额。五个目的地可分别查询。核验日 ETIAS 尚未启用。法规按 EUR-Lex 再用条款署名。 | [意大利外交部](https://www.esteri.it/en/servizi-opportunita/ingressosoggiornoinitalia/visto_ingresso/paesi_soggetti_visto/) · [EUR-Lex 免签条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [ETIAS 状态](https://travel-europe.europa.eu/en/etias/not-operational) |
| 新加坡和马来西亚 | 新加坡外交部的签证查询页注明名单来自 ICA，未查到允许再发布完整普通护照名单的许可或开放数据。马来西亚开放目录仍以入境流量、护照签发等统计为主，移民局的签证要求页及民航资料未找到覆盖本项目用途的再发布许可。两地继续作为护照签发地。 | [新加坡外交部来源说明](https://www.mfa.gov.sg/visiting-singapore/check-if-you-need-a-singapore-visa/) · [ICA 条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29) · [马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据许可](https://developer.data.gov.my/faq) |
| 指标和地图 | 意大利及越南使用 WDI 2025 年名义 GDP 与人口。台湾 GDP 为主计总处表 1-1 的 2025 年修订值 924,172 百万美元，换算为美元；人口为户政司 2025 年 12 月底登记人口 23,299,132，站点注明统计口径。18 个目的地均使用 WHR 2026 的 2023–2025 年生活评价。台湾、意大利和越南的幸福评分分别为 6.714、6.574、6.428。地图采用 Natural Earth v5.1.2 公共领域几何。 | [台湾国民账户](https://eng.stat.gov.tw/News_Content.aspx?n=2336&s=236902) · [国民账户再用条款](https://www.stat.gov.tw/cp.aspx?n=3164) · [台湾户籍人口](https://www.ris.gov.tw/info-liferay/app/channel/newsDetail/26007114?p=2) · [户籍资料再用条款](https://www.ris.gov.tw/app/en/133) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据与许可](https://www.worldhappiness.report/data-sharing/) · [地图使用条款](https://www.naturalearthdata.com/about/terms-of-use/) |

### 柬埔寨、老挝、葡萄牙扩围与新加坡、马来西亚复核

2026-12-27 核验后，覆盖 **44 个护照签发地、21 个旅行目的地、903 条跨境入境关系**。新增目的地为柬埔寨、老挝及葡萄牙，新增护照签发地为蒙古、哈萨克斯坦、卢森堡和斯洛文尼亚。增加 201 条入境关系和 9 个指标值。统计按国家及地区，继续采用 18–64 岁旅客持一本普通护照搭乘民航作短期独立旅游的口径。

| 范围 | 核对结果 |
| --- | --- |
| 柬埔寨 | 以柬埔寨驻英国使馆发布的普通护照免签表核对双边规则。菲律宾、越南等适用 30 天免签，文莱和泰国适用 14 天。使馆 2025 年免签表将香港特别行政区和匈牙利的相关豁免列在外交和公务护照栏。对适用签发地记录 30 天旅游落地签，并注明可选择提前办理电子签、乘飞机须填电子入境表。按柬埔寨《著作权及邻接权法》第 10 条发布独立归类的政策事实。 |
| 老挝 | 普通护照免签类别根据老挝外交部的双边及单方面豁免清单记录。日本、蒙古等适用 30 天，瑞士及卢森堡适用 15 天。其余适用签发地采用指定国际机场的 30 天旅游落地签。香港特别行政区、台湾的落地签路径分别与其主管机关公布的旅行指引交叉核对。按老挝《知识产权法》第 93 条整理官方措施。 |
| 葡萄牙 | 覆盖葡萄牙本土、亚速尔群岛和马德拉群岛。适用申根短停限额的类别与奥地利、德国、法国欧洲领土、意大利、西班牙共用滚动 180 天内累计 90 天的限额。依 EUR-Lex 再用条款署名。 |
| 新加坡和马来西亚 | 重新核对主管机关签证名单、立法和开放数据目录，仍未找到符合本项目发布范围的明确再发布许可。两地继续列为护照签发地，待获得可再发布的普通护照名单再列为旅行目的地。 |
| 指标和地图 | 三地 GDP 和人口取自世界银行 WDI 的 2025 年数据，采用 CC BY 4.0 及世界银行补充条款。幸福评分为 WHR 2026 的 2023–2025 年平均生活评价，按 CC BY 4.0 署名。三地依次为 4.462、5.515、6.029。地图采用 Natural Earth v5.1.2 公共领域几何，葡萄牙合并本土和两个群岛。 |

- 柬埔寨的政策和再用依据见[使馆免签表](https://www.cambodiaembassyuk.org/visa-exemption/)、[使馆旅游签证说明](https://www.cambodiaembassycbr.org/all-visa-services)、[英国政府落地签核对页](https://www.gov.uk/foreign-travel-advice/cambodia/entry-requirements)、[柬埔寨电子入境表](https://www.arrival.gov.kh/)和[柬埔寨著作权法](https://www.cdc.gov.kh/wp-content/uploads/2022/05/LAW-ON-THE-COPYRIGHT-AND-RELATED-RIGHTS_030213-.pdf#page=6)。
- 老挝的政策和再用依据见[外交部免签清单](https://www.mofa.gov.la/gweb/gweb/backend/web/index.php?file=_J372876QbPE3GhiLGXCOH%2F46f49ea89aaddb9e6ad50303373070a4.pdf&r=site%2Fdownloadfile)、[移民部门签证说明](https://www.immigration.gov.la/en/visas)、[老挝电子签问答](https://laoevisa.gov.la/faq)、[香港入境处旅行说明](https://www.immd.gov.hk/eng/service/travel_document/visa_free_access.html?s=100128805)、[台湾领事事务局落地签清单](https://www.boca.gov.tw/dl-4250-bc7da479a4d2418ab92b51a6dae38019.html#page=7)和[老挝知识产权法](https://www.wipo.int/wipolex/en/legislation/details/22624)。
- 葡萄牙依据[葡萄牙政府短期申根签证说明](https://www.gov.pt/servicos/pedir-um-visto-schengen-de-curta-duracao)、[申根免签条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng)和[EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)。
- 新加坡、马来西亚的复核记录见[ICA 使用条款](https://www.ica.gov.sg/terms-of-use)、[ICA 开放数据目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29)、[马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)和[马来西亚开放数据许可](https://developer.data.gov.my/faq)。
- 新增签发地的个别规则包括蒙古居民可通过指定代理申请日本旅游电子签、哈萨克斯坦普通护照赴印度尼西亚免签 30 天，以及卢森堡和斯洛文尼亚普通护照赴越南适用 45 天旅游免签。[日本电子签指引](https://www.mofa.go.jp/j_info/visit/visa/visaonline.html) · [印度尼西亚 2026 年免签修订](https://peraturan.bpk.go.id/Details/352503/permen-imipas-no-10-tahun-2026) · [越南第 229 号决议](https://vanban.chinhphu.vn/default.aspx?docid=214878&pageid=27160)
- 柬埔寨普通护照赴台湾继续归为事先办签，更新说明以反映 2026-08-01 起暂停适用网络入境许可和指定团体旅游便利。旧快照保留当时的数据。[台湾主管机关公告](https://en.mofa.gov.tw/News_Content.aspx?n=1329&s=122694)
- 指标与地图许可见[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use)、[WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)和[Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)。

### 菲律宾、文莱、希腊核验与亚洲及欧洲签发地扩围

2026-12-27 核验后，覆盖 **48 个护照签发地、23 个旅行目的地、1,081 条跨境入境关系**。新增目的地为菲律宾和希腊，新增签发地为阿联酋、卡塔尔、爱沙尼亚和斯洛伐克。增加 178 条入境关系和 6 个指标值。比较仍按国家及地区，以 18–64 岁旅客持一本普通护照搭乘民航短期独立旅游为基准。

| 范围 | 核对结果 |
| --- | --- |
| 菲律宾 | 以外交部 eVisaPH 公布的第 408 号行政命令及后续措施适用名单为准，多数本版签发地初次免签停留 30 天，文莱、柬埔寨等同样适用。香港特别行政区护照免签 14 天。印度普通护照的 14 天旅游免签要求住宿、返程或续程机票及财力证据。依菲律宾方面续期公告及台湾领事事务局转述，台湾普通护照的 14 天旅游免签试行至 2027-06-30。eTravel 作为电子入境表记录。按菲律宾《知识产权法》第 175、176 条独立归类政策事实。 |
| 希腊 | 以希腊外交部普通护照签证表核对申根条例及自由流动规则。适用申根限额的旅客在希腊与奥地利、德国、法国欧洲领土、意大利、葡萄牙和西班牙等申根目的地共用滚动 180 天内累计 90 天的限额。按 EUR-Lex 再用条款署名。 |
| 文莱 | 核对了外交部的签证分类、入境名单和转载条款。开放数据目录未提供能按明确许可再发布的普通护照签证名单。世界银行有 2025 年 GDP 和人口，WHR 2026 的可比幸福评分缺失。本批沿用三项指标齐全的发布门槛，文莱继续列为护照签发地。 |
| 新加坡和马来西亚 | 重新核对主管机关名单、开放目录及再发布条款，仍未查到可用于发布完整普通护照名单的明确许可。两地继续列为护照签发地。 |
| 指标和地图 | 菲律宾和希腊的 GDP 及人口取自 WDI 2025 年数据，采用 CC BY 4.0 及世界银行补充条款。幸福评分取自 WHR 2026 的 2023–2025 年平均生活评价，分别为 6.206 和 5.697，按 CC BY 4.0 署名。地图使用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元，覆盖两个目的地的主要岛屿。 |

- 菲律宾的政策和再用依据见[外交部普通护照免签名单](https://evisa.gov.ph/page/policy?l1=Non-Immigrant+Visas&l2=Free+to+enter+the+Philippines+without+Visa)、[印度普通护照入境通告](https://www.immigration.gov.ph/wp-content/uploads/2026/01/MEMORANDUM-CIRCULAR-2025-003.pdf)、[台湾护照试行续期说明](https://www.boca.gov.tw/sp-foof-countrycp-02-11-6fcbf-02-1.html)、[电子入境表](https://etravel.gov.ph/frequently-asked-questions)及[《知识产权法》](https://www.ecommerce.dti.gov.ph/wp-content/uploads/2020/11/RA-8293-Intellectual-Property-Code-of-the-Philippines.pdf#page=62)。
- 希腊依据[希腊外交部签证表](https://www.mfa.gr/en/services/visas-for-foreigners-traveling-to-greece/countries-requiring-or-not-requiring-a-visa/)、[欧盟短期签证政策](https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en)和[EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)。
- 暂缓目的地的核对记录见[文莱签证名单](https://www.mfa.gov.bn/visa-information)、[外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx)、[文莱开放数据目录](https://www.data.gov.bn/)、[新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use)、[ICA 开放数据目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29)、[马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)及[马来西亚开放数据许可](https://developer.data.gov.my/faq)。
- 新增签发地的规则按各目的地核对。阿联酋普通护照赴日本可免签 30 天，卡塔尔普通电子护照赴日使用 JAVES 提前注册。卡塔尔赴柬埔寨采用其外交部指定的电子签路径，赴老挝按可核验的旅游电子签记录。爱沙尼亚、卡塔尔和斯洛伐克的韩国短期免签路径包含 K-ETA 暂时豁免。斯洛伐克赴越南适用 45 天旅游免签。[日本对阿联酋的免签措施](https://www.mofa.go.jp/press/release/press3e_000476.html) · [日本驻卡塔尔使馆护照注册](https://www.qa.emb-japan.go.jp/itpr_ja/11_000001_00495.html) · [卡塔尔外交部赴柬说明](https://mofa.gov.qa/en/qatar-and-the-world?country=kh) · [老挝电子签资格](https://laoevisa.gov.la/article/Who%20can%20Apply%20for%20Lao%20eVisa) · [韩国驻卡塔尔使馆通知](https://overseas.mofa.go.kr/qa-en/brd/m_23226/view.do?seq=21) · [韩国 K-ETA 延期通知](https://www.mofa.go.kr/ca-en/brd/m_5231/view.do?seq=761822) · [越南第 229 号决议](https://vanban.chinhphu.vn/default.aspx?docid=214878&pageid=27160)
- 指标与地图许可见[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use)、[WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)和[Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)。

### 印度、瑞士、荷兰核验与亚洲及欧洲签发地扩围

2026-12-28 核验后，覆盖 **52 个护照签发地、26 个旅行目的地、1,326 条跨境入境关系**。新增目的地为印度、瑞士和欧洲荷兰，新增签发地为不丹、尼泊尔、拉脱维亚和立陶宛。新增 245 条入境关系和 9 个指标值。仍按国家及地区比较 18–64 岁旅客持一本普通护照乘民航短期独立旅游的入境路径。

| 范围 | 核对结果 |
| --- | --- |
| 印度 | 适用签发地以标准 30 天旅游电子签为基准。一年及五年电子签的有效期与单次停留分开处理。日本和韩国普通护照在指定机场可办 60 天落地签。阿联酋落地签须有此前获发印度签证的记录，基准采用电子签。香港特别行政区普通护照须事先办理常规旅游签证。根据 2025 年政府公报，不丹和尼泊尔普通护照从本地直飞的行程享有免签，其他始发地有适用条件。表内依据官方措施独立整理。 |
| 瑞士 | 对照瑞士联邦移民事务秘书处的普通护照说明、欧盟–瑞士自由流动协议和 EFTA 公约。适用申根短停限额的旅客在瑞士与其他申根目的地共用滚动 180 天内累计 90 天的限额。按《瑞士著作权法》第 5 条及 EUR-Lex 再用条款整理官方措施。 |
| 欧洲荷兰 | 目的地采用欧洲荷兰申根入境口径，对应地图仅使用欧洲荷兰图形。荷兰王国加勒比地区适用独立的短期签证制度。来源为荷兰外交部 NetherlandsWorldwide，公开网页内容适用 CC0。 |
| 文莱、新加坡和马来西亚 | 复核了主管机关名单、再发布条款和开放数据目录，三地的普通护照政策仍缺少符合本项目用途的明确再发布许可。文莱也缺少与本库一致的 WHR 幸福评分。三地继续列为护照签发地。 |
| 指标和地图 | GDP 与人口为世界银行 WDI 2025 年数据，采用 CC BY 4.0 及补充条款。印度、瑞士、荷兰的幸福评分分别为 4.536、7.018 和 7.223，取自 WHR 2026 的 2023–2025 年平均生活评价，按 CC BY 4.0 署名。新增地图使用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。 |

- 印度的政策和再用依据见[电子签门户](https://www.indianvisaonline.gov.in/evisa/)、[指定机场落地签](https://indianvisaonline.gov.in/visa/visa-on-arrival.html)、[2025 年公报免签令](https://mha.gov.in/files/notice_document/ImmigrationForeignersExemptionOrder2025_0.pdf#page=3)、[香港护照旅游签通告](https://cgiguangzhou.gov.in/public_files/assets/pdf/whatsnew_ADVISORY_TOURIST_VISA_160626.pdf)、[政府新闻局转载条款](https://www.pib.gov.in/content/102_2_Copyright-Policy.aspx)、[《印度著作权法》第 52(1)(q) 条](https://upload.indiacode.nic.in/showfile?actid=AC_CEN_9_30_00006_195714_1517807321712&filename=A1957-14.pdf&type=actfile#page=35)及[印度最高法院关于事实与版权的判决](https://api.sci.gov.in/judgment/judis/30019.pdf#page=36)。
- 瑞士和荷兰的政策及再用依据见[瑞士移民事务秘书处按护照签发地查询](https://www.sem.admin.ch/en/entry-requirements-by-nationality)、[《瑞士著作权法》第 5 条](https://www.fedlex.admin.ch/eli/cc/1993/1798_1798_1798/en#art_5)、[荷兰外交部短期签证类型](https://www.netherlandsworldwide.nl/visa-the-netherlands/types-of-visa)、[加勒比短期签证](https://www.netherlandsworldwide.nl/caribbean-visa/short-stay)、[荷兰外交部 CC0 条款](https://www.netherlandsworldwide.nl/about-the-website)及[EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)。
- 新增签发地的具体规则包括不丹普通护照赴泰国可免签 30 天，尼泊尔普通护照从当地申请泰国旅游电子签。拉脱维亚赴韩国的 K-ETA 临时豁免延续至 2027-12-31，立陶宛赴韩国须办理 K-ETA。不丹和尼泊尔赴美国按事先办签记录，并注明适用旅游签证保证金要求。[不丹外交部泰国免签通知](https://www.mfa.gov.bt/notification-30/) · [泰国驻尼泊尔使馆电子签说明](https://kathmandu.thaiembassy.org/en/page/general-information?menu=611ccf7f83bccc5fac3c6982) · [拉脱维亚外交部赴韩指引](https://www.mfa.gov.lv/lv/dienvidkoreja-celojumu-bridinajumi) · [韩国驻立陶宛使馆通知](https://lt.mofa.go.kr/lt-en/brd/m_28409/view.do?seq=18) · [美国签证保证金规则](https://travel.state.gov/en/newsroom/visas/2026/countries-subject-to-visa-bonds.html)
- 暂缓目的地的核对记录见[文莱外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx)、[文莱开放数据目录](https://www.data.gov.bn/)、[新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use)、[ICA 开放数据目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29)、[马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)及[马来西亚开放数据许可](https://developer.data.gov.my/faq)。
- 指标与地图许可见[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use)、[WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)和[Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)。

### 尼泊尔、不丹、瑞典核验与亚洲及欧洲签发地扩围

2026-12-28 核验后，覆盖 **56 个护照签发地、28 个旅行目的地、1,540 条跨境入境关系**。新增目的地为尼泊尔和瑞典，新增签发地为澳门特别行政区、马尔代夫、保加利亚和罗马尼亚。新增 214 条入境关系和 6 个指标值。继续按国家及地区比较普通护照持有人乘民航短期独立旅游的入境路径。

| 范围 | 核对结果 |
| --- | --- |
| 尼泊尔 | 印度普通护照免签。其他本批签发地按旅游落地签记录，以移民局的标准 30 天为基准。移民局也提供 15 天和 90 天选项。南亚区域合作联盟中符合条件的签发地，包括不丹和马尔代夫，在每个日历年首次符合条件的访问可免签证费，仍办理落地签。按《尼泊尔著作权法》第 4 条独立整理行政决定与数据事实。 |
| 瑞典 | 对照瑞典移民局短期入境说明、申根签证条例和自由流动协议。适用申根短停限额的旅客在瑞典与其他申根目的地共用滚动 180 天内累计 90 天的限额。按 EUR-Lex 再用条款及《瑞典著作权法》第 9 条整理官方措施。 |
| 不丹 | 移民局规定印度普通护照持有人可在入境口岸取得入境许可，马尔代夫和孟加拉国可办理落地签，其余适用普通护照通常须提前办理电子签。官方立法和行政文本的再用依据见不丹《著作权法》。WDI 有 2025 年 GDP 和人口，WHR 2026 的 2023–2025 年平均生活评价没有不丹记录，历史记录最近一行为 2018 年，不能满足本版的统计期要求。因此暂缓列为目的地。 |
| 文莱、新加坡、马来西亚 | 复核了移民主管机关名单、使用条款与开放数据目录。未查到符合本项目范围的普通护照名单再发布许可。文莱亦缺少同口径幸福评分。三地继续列为护照签发地。 |
| 指标和地图 | 尼泊尔和瑞典的 GDP 及人口使用世界银行 WDI 2025 年数据，按 CC BY 4.0 和补充条款署名。WHR 2026 的 2023–2025 年平均生活评价分别为 5.147 和 7.255，按 CC BY 4.0 署名。地图使用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。 |

- 尼泊尔的政策和再用依据见[旅游签证及落地签限制](https://immigration.gov.np/eta-visa-nepal)、[机场入境说明](https://gbia.immigration.gov.np/arrival-information)和[《尼泊尔著作权法》](https://www.wipo.int/wipolex/en/legislation/details/7230)。
- 瑞典的政策和再用依据见[移民局申根短期签证](https://www.migrationsverket.se/en/you-want-to-apply/visiting-sweden/visiting-sweden-for-up-to-90-days-entry-visa.html)、[申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng)、[EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)和[《瑞典著作权法》](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-1960729-om-upphovsratt-till-litterara-och_sfs-1960-729/)。
- 不丹核对记录见[移民局入境规则](https://www.doi.gov.bt/?lang=en&page_id=566)、[不丹旅游部门签证说明](https://bhutan.travel/visa)、[《不丹著作权法》](https://www.wipo.int/wipolex/en/legislation/details/5213)和[WHR 统计工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx)。
- 澳门特别行政区按实际旅行证件单列。印度尼西亚自 2026 年 7 月起允许持澳门特别行政区普通护照免签 30 天。赴香港特别行政区短期免办入境许可须满足合资格澳门永久居民条件。赴台湾登记为适用条件下的 30 天临时入境许可。马尔代夫普通护照赴印度适用双边 90 天旅游免签，赴柬埔寨适用 30 天免签。保加利亚与罗马尼亚赴美国按事先办签归类。[澳门特别行政区政府印度尼西亚免签通告](https://www.gov.mo/en/news/404539/) · [香港入境处澳门居民入境安排](https://www.immd.gov.hk/en/services/hk-visas/overseas-chinese-entry-arrangement/macao.html) · [台湾移民署临时入境许可](https://www.immigration.gov.tw/5382/5385/7244/7250/7296/%E5%81%9C%E7%95%99/30156/) · [印度与马尔代夫签证协议](https://www.mea.gov.in/Images/CPV/vfa/Visa_Agreement_English_Maldives.pdf) · [马尔代夫赴柬免签通知](https://foreign.gov.mv/index.php/en/media-center/news/visa-exemption-for-maldivians-travelling-to-cambodia) · [美国免签计划当前名单](https://esta.cbp.dhs.gov/)
- 保加利亚普通护照赴韩国的 K-ETA 暂时豁免有效至 2027-12-31。罗马尼亚普通护照按韩国驻罗马尼亚使馆公布的规则办理 K-ETA。[保加利亚外交部旅行说明](https://mfa.bg/bg/embassyinfo/south%20korea) · [韩国驻罗马尼亚使馆签证规则](https://overseas.mofa.go.kr/ro-ro/wpge/m_24738/contents.do)
- 文莱、新加坡、马来西亚复核资料见[文莱外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx)、[文莱开放数据目录](https://www.data.gov.bn/)、[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use)、[ICA 开放目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29)、[马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)及[马来西亚开放数据许可](https://developer.data.gov.my/faq)。
- 指标和地图许可见[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use)、[WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)和[Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)。

### 斯里兰卡、马尔代夫、挪威核验与亚洲及欧洲签发地扩围

2026-12-28 核验后，覆盖 **60 个护照签发地、30 个旅行目的地、1,771 条跨境入境关系**。新增斯里兰卡和挪威本土两个目的地，以及巴林、阿曼、塞浦路斯和马耳他四个签发地，共新增 231 条入境关系和 6 个指标值。继续按国家及地区比较普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 斯里兰卡 | 2026-05-25 起，普通旅游通常须在出发前办理 ETA，标准停留 30 天。部分签发地免缴 ETA 费用。马尔代夫普通护照经 ETA 可获 90 天旅游签证。持台湾护照按有条件入境记录，目前需要当地担保及移民机关预先批准。本批纳入斯里兰卡目的地。台湾主管机关暂缓受理斯里兰卡普通护照的独立旅游签证，目前的入境分类无法准确表示该暂停状态，因此斯里兰卡签发地延后。 |
| 挪威本土 | 分别按欧洲经济区及欧洲自由贸易联盟的人员流动安排、申根短期免签与事先办签规则记录。适用申根短停的访客按每 180 天累计 90 天处理。地图范围为挪威本土，涵盖其沿岸岛屿。斯瓦尔巴实行单独的入境规则，另与扬马延岛一起排除在本批地图范围外。 |
| 马尔代夫 | 核实了普通游客的旅游落地签、出入境申报要求及印度、柬埔寨相关的双边例外。世界银行可提供 2025 年 GDP 和人口，WHR 2026 工作簿最近的生活评价观察值为 2020 年，缺少本项目采用的 2023–2025 年三年平均值。本批仅保留其护照签发地覆盖。 |
| 不丹、文莱、新加坡、马来西亚 | 不丹和文莱缺少同口径的 2023–2025 年幸福评分。文莱外交部一般条款要求书面许可，开放目录未找到适用的完整旅游签证名单。新加坡和马来西亚仍未找到涵盖完整名单的明确再发布许可。四者继续作为护照签发地覆盖。 |

- 斯里兰卡规则依据移民机关 2026 年措施独立整理。《斯里兰卡知识产权法》第 8 条规定，行政决定及其官方译文不受著作权保护。香港和澳门特别行政区护照要求分别与当地主管机关核对。[斯里兰卡移民局生效公告](https://immigration.gov.lk/pages_e.php?id=60) · [官方 ETA 门户](https://www.eta.gov.lk/slvisa/) · [香港入境处赴斯里兰卡说明](https://www.immd.gov.hk/eng/press/press-releases/20260413.html) · [澳门身份证明局签证资料](https://www.dsi.gov.mo/download/visa_free_list_c.pdf#page=2) · [台湾方面赴斯里兰卡说明](https://www.boca.gov.tw/sp-foof-countrycp-02-182-70658-02-1.html) · [台湾方面对指定签发地的签证受理规则](https://www.boca.gov.tw/cp-159-249-4162c-2.html) · [斯里兰卡知识产权法](https://documents.gov.lk/view/acts/2003/11/36-2003_E.pdf#page=10)
- 挪威入境信息以官方解释及相关法例为依据独立整理，按挪威著作权法第 14 条核对官方文件再用范围，并遵循 EUR-Lex 再用条款。[挪威移民局短期旅游说明](https://www.udi.no/en/want-to-apply/visit-and-holiday/to-visit-norway-without-a-visa/) · [斯瓦尔巴规则](https://www.udi.no/en/word-definitions/svalbard/) · [申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [挪威著作权法](https://www.wipo.int/wipolex/en/legislation/details/18686) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)
- 马尔代夫政策及许可依据见[移民局旅游签证](https://www.immigration.gov.mv/visa/tourist-visa)、[印度与马尔代夫签证协议](https://www.mea.gov.in/Images/CPV/vfa/Visa_Agreement_English_Maldives.pdf#page=1)、[马尔代夫外交部柬埔寨免签通知](https://foreign.gov.mv/index.php/en/media-center/news/visa-exemption-for-maldivians-travelling-to-cambodia)及[马尔代夫著作权法第 6 条](https://www.wipo.int/wipolex/en/legislation/details/22831)。文莱、新加坡、马来西亚的许可复核沿用上一批所列政府目录及使用条款。
- 两个目的地使用世界银行 WDI 2025 年 GDP 和人口。WHR 2026 的 2023–2025 年平均生活评价分别为斯里兰卡 4.013、挪威 7.242。两套指标均按 CC BY 4.0 及各自适用条款署名，地图使用 Natural Earth v5.1.2 公共领域数据。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 统计工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 新增签发地的入境事实来自各目的地主管机关。巴林和阿曼符合新西兰 NZeTA 路径，马耳他适用美国 ESTA，塞浦路斯按事先办签记录。韩国驻希腊使馆明确列出希腊与塞浦路斯的 K-ETA 临时豁免，有效至 2027-12-31。本版据此更新希腊记录，历史快照继续按各自版本提供。[新西兰移民局免签名单](https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/) · [美国 ESTA 名单](https://esta.cbp.dhs.gov/) · [韩国驻希腊使馆签证规则](https://www.mofa.go.kr/gr-en/wpge/m_6937/contents.do)

### 孟加拉国、巴基斯坦、丹麦核验与亚洲及欧洲签发地扩围

2026-12-28 核验后，覆盖 **63 个护照签发地、33 个旅行目的地、2,049 条跨境入境关系**。新增孟加拉国、巴基斯坦和欧洲丹麦三个目的地，以及科威特、列支敦士登和摩纳哥三个签发地。共新增 278 条入境关系和 9 个指标值。继续按国家及地区比较普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 孟加拉国 | 依据《2026 年签证政策》第 12 条记录指定签发地和从没有当地常驻使团的地方启程的适用条件。指定旅客可在国际机场申请标准 30 天单次落地签。尼泊尔游客每年可申请一次免费落地签，马尔代夫游客可在达卡申请落地签。台湾普通护照须由入境机关按到访理由个案审查，归为有条件入境。孟加拉国普通护照的签发地覆盖暂缓，台湾对指定签发地的普通独立旅游签证另有受理限制。 |
| 巴基斯坦 | 适用的海湾阿拉伯国家合作委员会普通护照按新版 90 天免签记录，尼泊尔和马尔代夫普通护照分别按双边一个月及三个月的免签记录。普通在线旅游签和旅游类 Visa Prior to Arrival 均须在出发前获批，归入电子签。印度普通护照的旅游签需要获认可的旅行服务方，台湾普通护照须通过领事渠道按访问目的审核，两者记录为有条件入境。巴基斯坦普通护照的签发地覆盖暂缓，台湾对指定签发地的普通独立旅游签证另有受理限制。 |
| 欧洲丹麦 | 按申根法规及人员自由流动安排记录。适用申根短停的访客按每 180 天累计 90 天处理。地图覆盖欧洲丹麦，格陵兰和法罗群岛各有单独的入境安排。 |
| 马尔代夫、不丹、文莱、新加坡、马来西亚 | 马尔代夫、不丹及文莱缺少 2023–2025 年同口径幸福评分。文莱外交部要求书面许可，未在开放目录找到完整名单。新加坡和马来西亚的官方签证名单仍缺少适用整份名单的明确再发布依据。五者继续作为护照签发地覆盖。 |

- 孟加拉国及巴基斯坦的发布内容为独立编写的政策事实分类，依据两地著作权法核对保护范围，附主管机关出处。两地政府的政策原文和名单照录件未作为数据发布。[孟加拉国签证政策](https://immi.specialbranch.gov.bd/docs/visa_policy.pdf#page=36) · [孟加拉国著作权法](https://www.wipo.int/wipolex/en/legislation/details/23028) · [孟加拉国驻尼泊尔使馆](https://kathmandu.mofa.gov.bd/pages/static-pages/6952668735ce18e1c05a9d30) · [马尔代夫外交部赴孟说明](https://foreign.gov.mv/index.php/en/consular/for-maldivian/visa-information/visa/bangladesh) · [巴基斯坦移民及护照总局](https://dgip.gov.pk/visa/categories.php) · [巴基斯坦内政部 VPA 文件](https://tdap.gov.pk/wp-content/uploads/2024/10/VISA.pdf#page=2) · [巴基斯坦对海合会普通护照措施](https://mofa.gov.pk/press-releases/gcc-citizens-now-enjoy-visa-free-travel-to-pakistan-for-business-and-tourism?mission=Kuwait+Post) · [巴基斯坦著作权条例第 10 条](https://www.tipp.gov.pk/ur-pk/site/display/611) · [台湾方面对指定签发地的签证受理规则](https://www.boca.gov.tw/cp-159-249-4162c-2.html)
- 欧洲丹麦政策按丹麦著作权法第 9 条核对官方文件再用范围，并遵循 EUR-Lex 再用条款。地图采用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。[丹麦移民局短期签证名单](https://www.nyidanmark.dk/en-GB/Words-and-concepts/US/Visum/Countries-with-a-visa-requirement-and-visa-free-countries) · [丹麦著作权法](https://www.retsinformation.dk/eli/lta/2023/1093/pdf#page=2) · [格陵兰和法罗群岛规则](https://www.nyidanmark.dk/en-GB/You-want-to-apply/Short-stay-visa/Visa-to-the-Faroe-Island-or-Greenland/) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP 和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为孟加拉国 4.319、巴基斯坦 4.868、丹麦 7.539。两套指标按 CC BY 4.0 及各自适用条款署名。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 统计工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 新增签发地以目的地主管机关记录为准。科威特赴新西兰的免签资格暂停至 2027-02-11，暂停期间须事先办签。列支敦士登和摩纳哥赴澳大利亚可申请 eVisitor，赴英国须申请 ETA。[新西兰移民局暂停公告](https://www.immigration.govt.nz/about-us/news-centre/visa-waiver-travel-changes-for-kuwait-nationals/) · [澳大利亚 eVisitor 护照资格](https://www.legislation.gov.au/F2023L01264/latest/text) · [英国 ETA 资格](https://www.gov.uk/guidance/check-when-you-can-get-an-electronic-travel-authorisation-eta)
- 暂缓目的地的复核依据包括[马尔代夫旅游签证](https://www.immigration.gov.mv/visa/tourist-visa)、[不丹入境规则](https://www.doi.gov.bt/?lang=en&page_id=566)、[文莱外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx)、[文莱开放数据目录](https://www.data.gov.bn/)、[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use)、[ICA 开放目录](https://data.gov.sg/datasets?agencies=Immigration+and+Checkpoints+Authority+%28ICA%29)、[马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)及[马来西亚开放数据许可适用范围](https://developer.data.gov.my/faq)。

### 蒙古、哈萨克斯坦、芬兰核验与亚洲及欧洲签发地扩围

2026-12-28 核验后，覆盖 **66 个护照签发地、36 个旅行目的地、2,343 条跨境入境关系**。新增蒙古、哈萨克斯坦和芬兰三个目的地，以及安道尔、沙特阿拉伯和土耳其三个签发地。共新增 294 条关系和 9 个指标值。比较继续按国家及地区统计普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 蒙古 | 依据常设免签安排及 2026 年临时旅游政策分别记录。34 个适用签发地的临时免签为 30 天，韩国适用单独的 90 天临时免签，两项措施均截至 2026-12-31。加拿大、日本和德国等继续按各自的常设规则，香港及澳门特别行政区普通护照分别为 14 天和 90 天。符合 K2 自助申请资格的旅客归入电子签，其他有签证要求的旅客按事先申请的领事路径覆盖。 |
| 哈萨克斯坦 | 依据外交部普通护照栏、领事政策及双边安排分类。适用单次 30 天免签的普通护照按已生效规则记录。印度每次 14 天、每 180 天累计 42 天。香港和澳门特别行政区仍为 14 天，协议所签的 30 天待遇待公布生效日期。适用 B12 电子签的旅客须提交获核准的邀请。哈方已宣布适用签发地的电子旅行授权自 2027-07-01 起成为强制要求，本版按核验日有效规定统计。 |
| 芬兰 | 按申根短期停留及欧洲人员自由流动规则记录。适用申根短停的访客按每 180 天累计 90 天处理。地图合并芬兰与奥兰群岛的地理单元。 |
| 马尔代夫、不丹、文莱、新加坡、马来西亚 | 马尔代夫、不丹和文莱缺少 2023–2025 年同口径幸福评分。文莱、新加坡和马来西亚也未在开放数据渠道找到可明确再发布的完整官方旅游签证名单。五者继续作为护照签发地覆盖。 |

- 依据蒙古著作权法第 7 条和哈萨克斯坦著作权法第 8 条核对官方文件和事实数据的再使用范围，发布独立编写的入境分类。蒙古临时措施的到期日已写入快照，适用 2027 年的政策须重新核验。[蒙古外交部免签表](https://en.consul.mn/visa/c/83) · [蒙古移民局 2026 年名单](https://immigration.gov.mn/en/articles/537/) · [蒙古对韩国旅游免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391) · [蒙古著作权法](https://legalinfo.mn/en/edtl/16531489964191) · [哈萨克斯坦外交部签证表](https://www.gov.kz/org/mfa/press/article/details/6764?lang=en) · [哈萨克斯坦电子签政策](https://www.gov.kz/org/mfa-ljubljana/press/article/details/229910?lang=en) · [哈萨克斯坦著作权法](https://adilet.zan.kz/eng/docs/Z960000006_)
- 已区分协议签署和生效时间，并记录哈萨克斯坦电子授权制度已公告的分期安排。[香港特别行政区协议公告](https://www.news.gov.hk/eng/2026/12/20261217/20261217_184128_493.html?name=law_order&type=category) · [澳门特别行政区协议公告](https://www.gcs.gov.mo/news/detail/en/N26LQD9LYC) · [哈萨克斯坦电子授权公告](https://www.gov.kz/org/mfa-ulaanbaatar/press/news/details/1318201?lang=en)
- 芬兰的政策和再用依据包括[芬兰外交部短期签证说明](https://um.fi/visa-to-visit-finland)、[奥兰群岛地位说明](https://um.fi/sr/the-special-status-of-the-aland-islands)、[芬兰著作权法第 9 条](https://www.finlex.fi/fi/lainsaadanto/1961/404)及[EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)。三处新增目的地的地图采用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。[Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP 和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为蒙古 5.936、哈萨克斯坦 6.633、芬兰 7.764。两套指标按 CC BY 4.0 及适用条款署名。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 统计工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 安道尔普通护照赴加拿大适用 eTA、赴美国适用 ESTA。沙特阿拉伯当地普通护照旅客可申请日本电子旅游签，印度驻沙特使馆已确认电子签渠道。土耳其普通护照持有人可按日本的机读护照规则免签，赴印度须事先办签。本版依据新西兰移民局名单修正列支敦士登赴新西兰为 NZeTA，历史版本继续按原快照提供。[加拿大 eTA 资格](https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/entry-requirements-country.html) · [美国免签计划](https://esta.cbp.dhs.gov/) · [日本电子签](https://www.mofa.go.jp/j_info/visit/visa/visaonline.html) · [日本免签名单](https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html) · [印度驻沙特使馆说明](https://www.eoiriyadh.gov.in/content/Website-Tourism.pdf#page=1) · [印度驻土耳其使馆说明](https://www.indembassyankara.gov.in/eoiank_pages/MTgz) · [新西兰移民局免签名单](https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/)
- 暂缓目的地的复核依据包括[马尔代夫旅游签证说明](https://www.immigration.gov.mv/visa/tourist-visa)、[不丹移民局入境规则](https://www.doi.gov.bt/?lang=en&page_id=566)、[文莱外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx)、[文莱开放目录](https://www.data.gov.bn/)、[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use)、[新加坡开放数据许可](https://data.gov.sg/open-data-licence)、[马来西亚移民局名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)及[马来西亚开放数据许可](https://developer.data.gov.my/faq)。

### 乌兹别克斯坦、吉尔吉斯斯坦、冰岛核验与亚洲及欧洲签发地扩围

2026-12-28 核验后，覆盖 **69 个护照签发地、39 个旅行目的地、2,655 条跨境入境关系**。新增乌兹别克斯坦、吉尔吉斯斯坦和冰岛三个目的地，以及乌兹别克斯坦、吉尔吉斯斯坦和塞尔维亚三个签发地。共新增 312 条关系和 9 个指标值。对比继续按国家及地区统计普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 乌兹别克斯坦 | 按外交部普通护照规则和总统令分别核对。美国普通护照自 2026-01-01 起享 30 天免签。适用的香港和澳门特别行政区护照乘民航往返或继续前往第三地时可免签停留 10 天。吉尔吉斯斯坦普通护照适用 60 天免签。印度适用的标准旅游电子签为 30 天，须持特定第三地有效签证才可使用的单独免签途径排除在排名的基准行程之外。 |
| 吉尔吉斯斯坦 | 核对至 2026-09-07 版法规。附件 1 所列签发地一般每 60 天可免签累计停留 30 天。乌兹别克斯坦普通护照适用 60 天／120 天，哈萨克斯坦、蒙古、土耳其和塞尔维亚普通护照适用 90 天／180 天。海湾六个适用签发地的普通护照适用 180 天／360 天。香港和澳门特别行政区符合条件的永久居民可免签 30 天，出境满 30 天后可再次使用该免签。按普通旅游口径记录 TS 电子签，独立旅游不计入以第三地居留或特定活动为前提的优惠。 |
| 冰岛 | 按申根短期停留及欧洲人员自由流动规则记录。适用申根短停的访客按每 180 天累计 90 天处理。 |
| 蒙古临时免签复核 | 截至 2026-12-28，蒙古移民局名单及现行政府决议仍将 34 个签发地的 30 天旅游免签、韩国的 90 天旅游免签定于 2026-12-31 结束。未找到官方延期公告，本版记录保留两个措施的原到期日。 |
| 马尔代夫、不丹、文莱、新加坡、马来西亚 | 马尔代夫、不丹和文莱缺少 2023–2025 年同口径幸福评分。开放数据渠道仍未找到文莱、新加坡和马来西亚可明确再发布的完整官方旅游签证名单。五者继续作为护照签发地覆盖。 |

- 乌兹别克斯坦及吉尔吉斯斯坦政策按两地著作权法第 8 条独立整理官方文件与事实。发布的是 PassMix 分类和口径说明。[乌兹别克斯坦外交部签证指南](https://gov.uz/en/mfa/pages/o-zbekiston-respublikasi-vizasi) · [乌兹别克斯坦电子签规定](https://lex.uz/docs/4143186) · [美国普通护照免签总统令](https://lex.uz/en/acts/7807760) · [乌兹别克斯坦著作权法](https://lex.uz/acts/1023494) · [吉尔吉斯斯坦现行规定及附件](https://cbd.minjust.gov.kg/160476/edition/2095/ru) · [吉尔吉斯斯坦内阁第 855 号决定](https://www.gov.kg/ru/npa/s/4751) · [吉尔吉斯斯坦电子签门户](https://www.evisa.e-gov.kg/get_information.php?lng=en) · [吉尔吉斯斯坦著作权法](https://ip.ilim.gov.kg/media/documents/e1/e1ffd03f73be449bcedf16533b51609ccb3f78dd9339963d0ae257ee72ad5c04_document.pdf#page=10)
- 冰岛签证规则按冰岛著作权法第 9 条和 EUR-Lex 条款核对再用范围。三处新目的地使用 Natural Earth v5.1.2 公共领域 1:50m 地图单元。[冰岛移民局签证说明](https://island.is/en/do-you-need-a-visa) · [冰岛著作权法](https://www.althingi.is/lagas/nuna/1972073.html) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP 和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为乌兹别克斯坦 6.283、吉尔吉斯斯坦 6.049、冰岛 7.540。两套指标均按 CC BY 4.0 及各自适用条款署名。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 统计工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 新增签发地以目的地主管机关资料为准。塞尔维亚普通生物识别护照赴申根区按 90 天／180 天免签记录，赴韩国需 K-ETA。泰国的现行规则对吉尔吉斯斯坦普通护照开放 30 天旅游免签，塞尔维亚普通护照适用落地签，乌兹别克斯坦普通护照须事先办理签证。[申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [韩国驻塞尔维亚使馆](https://overseas.mofa.go.kr/rs-sr/wpge/m_7939/contents.do) · [泰国官方签证调整公告](https://thailand.prd.go.th/en/content/category/detail/id/48/iid/538547) · [泰国驻莫斯科使馆](https://moscow.thaiembassy.org/en/publicservice/revision-of-thailand-s-visa-exemption-and-visa-on-arrival-schemes)
- 蒙古的两个到期日分别核对[移民局 34 个签发地公告](https://immigration.gov.mn/en/articles/537/)、[34 个签发地政府决议](https://legalinfo.mn/mn/detail?lawId=16532489409601)及[韩国普通护照旅游免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391)。暂缓目的地复核见[马尔代夫旅游签证](https://www.immigration.gov.mv/visa/tourist-visa)、[不丹移民局入境规则](https://www.doi.gov.bt/?lang=en&page_id=566)、[文莱外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx)、[文莱开放数据目录](https://www.data.gov.bn/)、[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use)、[新加坡开放数据许可](https://data.gov.sg/open-data-licence)、[马来西亚移民局签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)及[马来西亚官方开放数据目录](https://data.gov.my/data-catalogue/datasets)。

### 塔吉克斯坦、土库曼斯坦和比利时核验与签发地扩围

2026-12-28 核验后，覆盖 **71 个护照签发地、41 个旅行目的地、2,873 条跨境入境关系**。新增塔吉克斯坦和比利时两个目的地，以及塔吉克斯坦和阿尔巴尼亚两个签发地。新增 218 条入境关系和 6 个目的地指标值。对比按国家及地区统计普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 塔吉克斯坦 | 分别记录 30 天单方面免签、双边免签和最长停留 60 天的普通旅游电子签。符合条件的阿尔巴尼亚、老挝和越南旅客年满 55 岁时可使用单独的 14 天免签；榜单采用普通成年旅客都可使用的电子签路径。土耳其普通护照按领事签证记录。戈尔诺－巴达赫尚自治州的额外旅行许可排除在基准行程之外。 |
| 比利时 | 依据适用的申根短停规则及欧洲人员自由流动安排分类。适用申根短停的访客按每 180 天累计 90 天处理。阿尔巴尼亚符合条件的生物识别普通护照可免签，塔吉克斯坦普通护照须提前申请签证。 |
| 土库曼斯坦 | 查到电子签平台启用公告及领事签证规则，且有 2025 年 GDP 和人口。WHR 2026 工作簿没有 2023–2025 年同口径幸福评分，本批暂缓加入目的地。 |
| 蒙古临时免签 | 截至 2026-12-28，未找到新的官方延期公告。现行决议仍规定 34 个适用签发地的 30 天旅游免签和韩国的 90 天旅游免签均于 2026-12-31 到期。 |
| 马尔代夫、不丹、文莱、新加坡、马来西亚 | 马尔代夫、不丹和文莱缺少 2023–2025 年同口径幸福评分。开放数据目录和网站许可未提供文莱、新加坡和马来西亚完整官方签证名单的明确再发布依据。五者继续作为护照签发地覆盖。 |

- 塔吉克斯坦的入境分类依据第 464、190、31 和 188 号决议、双边安排与领事说明独立编写。塔吉克斯坦著作权法第 7 条规定官方文件和事实消息的适用范围。[免签合并法令](https://mmih.adlia.tj/SEARCH/DocumentView?DocumentId=140458) · [电子签法规](https://mmih.adlia.tj/SEARCH/DocumentView?DocumentId=128525) · [领事司电子签指南](https://consular.tj/en/pages/e-visa/) · [驻韩国使馆政策说明](https://mfa.tj/en/korea/consular-issues/consular-services/standard-visa) · [土耳其外交部公告](https://www.mfa.gov.tr/tacikistan-seyahat-edecek-turk-vatandaslarinin-dikkatine.tr.mfa) · [塔吉克斯坦著作权法](https://www.wipo.int/wipolex/en/legislation/details/23537)
- 比利时的入境分类依据官方措施独立编写，按《经济法典》第 XI.172 条第 2 款及 EUR-Lex 再用条款核对。比利时使用 Natural Earth v5.1.2 公共领域 1:50m Admin 0 Countries 轮廓，塔吉克斯坦使用同版本、同比例的 Admin 0 Map Units。[比利时移民局](https://dofi.ibz.be/en/themes/third-country-nationals/short-stay) · [比利时官方法条汇编](https://patrimoineculturel.cfwb.be/fileadmin/sites/colpat/uploads/GRAPHISME/Transmettre_et_proteger/Peps/Guide_explicatif_des_droits_d_auteur_et_droits_voisins.pdf#page=10) · [申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）和人口采用 2025 年世界银行 WDI。幸福评分采用 WHR 2026 的 2023–2025 年平均生活评价，塔吉克斯坦 5.591、比利时 6.926。两套指标按 CC BY 4.0 及各自适用条款署名。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [GDP API](https://api.worldbank.org/v2/country/BEL;TJK;TKM/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/BEL;TJK;TKM/indicator/SP.POP.TOTL?date=2025&format=json) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/) · [土库曼斯坦电子签平台公告](https://www.caa.gov.tm/item/4664) · [土库曼斯坦外交部签证说明](https://mfa.gov.tm/en/articles/684)
- 蒙古的两个到期日分别核对现行法令和移民局公告。[34 个签发地政府决议](https://legalinfo.mn/mn/detail?lawId=16532489409601) · [蒙古移民局名单](https://immigration.gov.mn/en/articles/537/) · [韩国普通护照旅游免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391)
- 暂缓目的地的复核参考各自的官方规则和开放数据渠道。[马尔代夫旅游签证](https://www.immigration.gov.mv/visa/tourist-visa) · [不丹移民局](https://www.doi.gov.bt/?lang=en&page_id=566) · [文莱外交部使用条款](https://www.mfa.gov.bn/Pages/Term-of-Use.aspx) · [文莱开放数据目录](https://www.data.gov.bn/) · [新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚官方开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 格鲁吉亚、亚美尼亚和卢森堡核验与签发地扩围

2026-12-29 核验后，覆盖 **74 个护照签发地、44 个旅行目的地、3,215 条跨境入境关系**。新增格鲁吉亚、亚美尼亚和卢森堡三个目的地，以及格鲁吉亚、亚美尼亚和黑山三个签发地。新增 342 条入境关系和 9 个目的地指标值。对比按国家及地区统计普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 格鲁吉亚 | 第 255 号政府令所列签发地一般可免签停留一年。香港和澳门特别行政区适用 30 天旅游免签。按官方电子签门户的现行资格区分 C5、需要第三地文件的普通电子签和领事旅游签。台湾普通护照的个案准入列为有条件。格鲁吉亚行政当局管理的国际机场为对比口径。 |
| 亚美尼亚 | 区分免签、落地签、电子签和须经邀请申请的领事签。部分签发地的 180 天免签按年度统计，持澳门特别行政区护照按双边协议适用 90 天。加拿大普通护照可办理落地签，印度普通护照按具备当地邀请等材料的电子签路径归类。第三地居留证限定的临时免签排除在基准行程之外。 |
| 卢森堡 | 按共同申根短停与欧洲人员自由流动规则归类。适用申根短停的访客按每 180 天累计 90 天处理。格鲁吉亚和黑山符合条件的普通生物识别护照可免签，亚美尼亚普通护照须事先办签。 |
| 蒙古临时免签 | 截至 2026-12-29，未找到新的官方延期公告。34 个签发地的 30 天旅游免签及韩国的 90 天旅游免签仍按 2026-12-31 到期处理。 |
| 此前暂缓的目的地 | 土库曼斯坦、马尔代夫、不丹和文莱仍缺少 2023–2025 年同口径幸福评分。开放数据目录和网站许可仍未提供文莱、新加坡和马来西亚完整官方签证名单的明确再发布依据。 |

- 格鲁吉亚入境规则结合第 255 号政府令、现行领事信息和签证门户逐项核验。按著作权法第 8 条独立整理官方文件中的入境规则。对符合 C5 资格的护照记录该类别，对须持第三地文件才能申请常规电子签的护照查核普通领事签路径。[免签政府令](https://matsne.gov.ge/en/document/view/2867361) · [电子签资格门户](https://www.evisa.gov.ge/GeoVisa/en/VisaApp) · [C5 规则](https://matsne.gov.ge/ka/document/view/6860218) · [领事入境指南](https://geoconsul.gov.ge/en/entering-georgia) · [格鲁吉亚著作权法](https://www.matsne.gov.ge/en/document/view/16198)
- 亚美尼亚以外交部普通护照查询、第三地居留临时免签期限及有关双边协议为准。按《民法典》第 1114 条独立归类官方文件和事实。巴基斯坦普通电子签资格名单排除亚美尼亚普通护照，个案领事路径列为有条件。[亚美尼亚签证查询](https://www.mfa.am/en/visa/) · [驻外领事签邀请名单](https://www.mfa.am/en/invitation_only) · [澳门特别行政区双边协议](https://www.arlis.am/en/acts/115516) · [亚美尼亚民法典](https://arlis.am/en/acts/216420) · [巴基斯坦签证主管机关](https://dgip.gov.pk/visa/categories.php)
- 卢森堡按申根法规和 EUR-Lex 再用条款发布独立分类，由卢森堡政务门户交叉核对。欧洲委员会 2026 年签证暂停机制报告区分了格鲁吉亚普通护照与外交、公务或官员护照。三个新增目的地的地图使用 Natural Earth v5.1.2 公共领域 1:50m 地图单元。[卢森堡入境说明](https://guichet.public.lu/en/citoyens/immigration/visite/travail/pays-tiers/sejour.html) · [申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [欧盟签证暂停机制报告](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=COM%3A2026%3A714%3AFIN#page=12) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）及人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价分别为格鲁吉亚 5.517、亚美尼亚 5.584、卢森堡 7.063。两套指标按 CC BY 4.0 及各自适用条款署名。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [GDP API](https://api.worldbank.org/v2/country/ARM;GEO;LUX/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/ARM;GEO;LUX/indicator/SP.POP.TOTL?date=2025&format=json) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 蒙古临时免签按两个现行决议分别核对。此前暂缓目的地按本批下载的指标工作簿和政府开放数据目录复查。[蒙古移民局公告](https://immigration.gov.mn/en/articles/537/) · [34 个签发地决议](https://legalinfo.mn/mn/detail?lawId=16532489409601) · [韩国免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391) · [文莱开放数据目录](https://www.data.gov.bn/) · [新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 阿塞拜疆、土耳其和波兰核验与签发地扩围

2026-12-29 核验后，覆盖 **76 个护照签发地、47 个旅行目的地、3,528 条跨境入境关系**。新增阿塞拜疆、土耳其和波兰三个目的地，以及阿塞拜疆和波斯尼亚和黑塞哥维那（波黑）两个签发地。本批新增 313 条入境关系和 9 个目的地指标值。对比按国家及地区统计普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 阿塞拜疆 | 区分常设免签、临时免签、落地签和 ASAN 电子签。香港及澳门特别行政区、日本、韩国、波黑、新加坡等适用签发地的临时免签各有起止日，一般限三次，每次最多 30 天。印度尼西亚普通护照可在国际机场办理落地签。亚美尼亚和台湾普通护照未列入 ASAN 资格范围，个案准入记录为有条件。 |
| 土耳其 | 按外交部普通护照资料区分 30 天与 90 天免签、普通旅游电子签及须提交第三地签证或居留证才能使用的电子签。印度、尼泊尔等在基准行程使用领事签，台湾普通护照可提前办理电子签。黑山普通护照自 2026-12-07 起须事先办签。 |
| 波兰 | 按共同申根短停及欧洲人员自由流动规则归类。适用申根短停的访客按每 180 天累计 90 天处理。波黑符合条件的生物识别普通护照可免签，阿塞拜疆普通护照须事先办签。 |
| 蒙古临时免签 | 截至 2026-12-29，本次复查未找到新的官方延期公告。34 个签发地的 30 天旅游免签和韩国的 90 天旅游免签均保留 2026-12-31 到期日。 |
| 此前暂缓的目的地 | 土库曼斯坦、马尔代夫、不丹和文莱仍缺 2023–2025 年同口径幸福评分。文莱、新加坡和马来西亚的开放数据目录与网站许可仍未给出完整官方签证名单的明确再发布依据。 |

- 阿塞拜疆依据著作权法第 7 条独立归类官方措施与事实。临时免签起止日期和次数以外交部最新名单和 ASAN 门户为准。阿塞拜疆普通护照赴亚美尼亚须获特别入境许可，按亚美尼亚外交部普通护照查询列为有条件。[阿塞拜疆免签名单](https://mfa.gov.az/en/category/visa/visa-free-countries) · [阿塞拜疆落地签](https://un.mfa.gov.az/en/category/getting-visa-at-airport/getting-visa-at-airport) · [ASAN 名单](https://evisa.gov.az/en/countries) · [阿塞拜疆著作权法](https://www.wipo.int/wipolex/en/legislation/details/5436) · [亚美尼亚签证查询](https://www.mfa.am/en/visa/)
- 土耳其政策按第 5846 号法律第 31 条独立整理官方措施，波兰依据该地著作权法第 4 条、政务门户许可及 EUR-Lex 再用条款独立分类。三个新目的地的地图采用 Natural Earth v5.1.2 公共领域 1:50m 地图单元。[土耳其外交部签证名单](https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa) · [土耳其官方版权法](https://www.mevzuat.gov.tr/File/GeneratePdf?mevzuatNo=5846&mevzuatTertip=3&mevzuatTur=Kanun#page=6) · [波兰外国人事务局签证说明](https://www.gov.pl/web/udsc-en/visas) · [波兰著作权法](https://isap.sejm.gov.pl/isap.nsf/download.xsp/WDU20250000024/T/D20250024L.pdf#page=3) · [申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）及人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为阿塞拜疆 4.993、土耳其 5.300、波兰 6.768。两套指标按 CC BY 4.0 及各自适用条款署名。[GDP API](https://api.worldbank.org/v2/country/AZE;POL;TUR/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/AZE;POL;TUR/indicator/SP.POP.TOTL?date=2025&format=json) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 蒙古按移民局现行公告和两个政府决议复查。暂缓目的地按同一指标工作簿与政府开放数据目录复核。[蒙古移民局公告](https://immigration.gov.mn/en/articles/537/) · [34 个签发地决议](https://legalinfo.mn/mn/detail?lawId=16532489409601) · [韩国免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391) · [文莱开放数据目录](https://www.data.gov.bn/) · [新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 阿联酋、卡塔尔和捷克核验与签发地扩围

2026-12-29 核验后，覆盖 **78 个护照签发地、49 个旅行目的地、3,776 条跨境入境关系**。新增阿联酋和捷克两个目的地，以及约旦和北马其顿两个签发地。本批新增 248 条入境关系和 6 个目的地指标值。对比按国家及地区统计普通护照持有人乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 阿联酋 | 分别记录海合会成员签发地的免签、适用双边安排的短期免签、入境时签发的访客签证及出发前办理的旅游签。普通香港和澳门特别行政区护照按已公布的 30 天免签记录。美国普通护照适用落地签，约旦普通护照须预先办签。印度、印度尼西亚、菲律宾、泰国和越南等适用签发地使用第三地居留证的落地签属于单独路径。 |
| 卡塔尔 | 已核对官方短期旅游签、落地签和 Hayya 电子签指南，以及第 7/2002 号著作权法第 4 条的官方文件再用依据。世界银行有 2025 年 GDP 和人口，WHR 2026 工作簿中卡塔尔最近一条评分是 2018 年，缺少 2023–2025 年同口径值。目的地继续暂缓，卡塔尔作为护照签发地继续覆盖。 |
| 捷克 | 采用共同申根短停与欧洲人员自由流动规则。适用普通短停签证或免签的访客按每 180 天累计 90 天处理。北马其顿符合条件的生物识别普通护照可免签，约旦普通护照须事先办签。 |
| 蒙古临时免签 | 截至 2026-12-29，本次复查未找到官方延期公告。34 个签发地的 30 天旅游免签及韩国普通护照的 90 天旅游免签均保留 2026-12-31 到期日。 |
| 其他此前暂缓的目的地 | 土库曼斯坦、马尔代夫、不丹和文莱仍缺 2023–2025 年同口径幸福评分。文莱、新加坡、马来西亚完整官方签证名单仍缺明确的再发布依据。 |

- 阿联酋按第 38/2021 号联邦法令第 3 条独立归类官方措施与事实。依据阿联酋政府说明及双边规则核对免签，结合承运人公布的机场发签流程核实落地签期限。[阿联酋外交部免签查询](https://www.mofa.gov.ae/en/visa-exemptions-for-non-citizen/) · [阿布扎比签证说明](https://adro.gov.ae/en/Visas) · [机场签证说明](https://www.emirates.com/english/before-you-fly/visa-passport-information/uae-visa-information/) · [第三地居留证落地签](https://icp.gov.ae/en/media-center/icp-expands-eligibility-for-uae-entry-visa-for-nationals-of-certain-countries/) · [阿联酋著作权法](https://uaelegislation.gov.ae/en/legislations/1534)
- 捷克按《著作权法》第 3 条与 EUR-Lex 再用条款独立归类官方申根及人员自由流动规则。阿联酋和捷克地图采用 Natural Earth v5.1.2 公共领域 1:50m 地图单元。[捷克外交部 90/180 天说明](https://mzv.gov.cz/jnp/en/information_for_aliens/short_stay_visa/x90_180_rule/index.html) · [申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [捷克著作权法](https://www.e-sbirka.cz/sb/2000/121) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价中，阿联酋和捷克均为 6.821。两套指标按 CC BY 4.0 及适用条款署名。[世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [GDP API](https://api.worldbank.org/v2/country/ARE;CZE;QAT/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/ARE;CZE;QAT/indicator/SP.POP.TOTL?date=2025&format=json) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/) · [卡塔尔官方签证查询](https://visitqatar.com/intl-en/plan-your-trip/visas) · [卡塔尔著作权法第 4 条](https://www.almeezan.qa/LawArticles.aspx?LawArticleID=40401&LawID=2637&language=en)
- 蒙古按移民局现行公告和两个政府决议复查。此前暂缓目的地按同一指标工作簿与政府开放数据目录复核。[蒙古移民局公告](https://immigration.gov.mn/en/articles/537/) · [34 个签发地决议](https://legalinfo.mn/mn/detail?lawId=16532489409601) · [韩国免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391) · [文莱开放数据目录](https://www.data.gov.bn/) · [新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 沙特阿拉伯、阿曼和斯洛伐克核验与签发地扩围

2026-12-29 核验后，覆盖 **80 个护照签发地、52 个旅行目的地、4,111 条跨境入境关系**。新增沙特阿拉伯、阿曼和斯洛伐克三个目的地，以及中国大陆签发的普通护照和摩尔多瓦普通护照两个签发地。本批新增 335 条入境关系和 9 个指标值，按国家及地区统计持单本普通护照乘民航短期独立旅游的入境路径。

| 核验对象 | 结论 |
| --- | --- |
| 沙特阿拉伯 | 采用 2026-12-25 生效的旅游签证规则和旅游电子签资格名单。海合会签发地适用免签，名单所列普通护照可办落地签或事先办电子签。单次旅游签可停留最多 90 天，多次签在一年有效期内累计最多 90 天。以旅行套餐、第三地签证或居留身份等申请的路径取决于额外资格。 |
| 阿曼 | 海合会签发地适用免签。第一组短期访客符合护照、住宿、返程、保险和资金要求时可免签 14 天。第二组另有适用的第三地签证或居留要求，无相关证件的基准行程按事先办签归类。 |
| 斯洛伐克 | 采用申根短停与欧洲人员自由流动规则。适用普通短停签证或免签的访客按每 180 天累计 90 天处理。符合条件的摩尔多瓦生物识别普通护照可免签，中国大陆签发的普通护照须事先办申根短停签证。 |
| 蒙古临时免签 | 截至 2026-12-29，公开的官方安排仍载明 2026-12-31 到期，涵盖 34 个签发地的 30 天免签和韩国普通护照的 90 天免签。本次复查未找到官方延期公告。 |
| 此前暂缓的目的地 | 卡塔尔、土库曼斯坦、马尔代夫、不丹和文莱缺少 2023–2025 年同口径幸福评分。新加坡、马来西亚和文莱完整官方签证名单仍缺明确的再发布依据。 |

- 按沙特著作权法第 4 条、阿曼第 65/2008 号皇家法令所附著作权法第 4 条和斯洛伐克著作权法第 5 条的官方文件或事实规定独立归类。斯洛伐克同步遵循 EUR-Lex 再用条款。三个新地图单元采用 Natural Earth v5.1.2 公共领域 1:50m 数据。[沙特官方公报](https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002689) · [沙特资格名单](https://visa.visitsaudi.com/) · [沙特著作权法](https://externalportal-backend-production.saip.gov.sa/sites/default/files/2022-06/copyright%20law%201.pdf#page=4) · [阿曼外交部入境指引](https://www.fm.gov.om/en/visitors/entry-visas/) · [阿曼警方服务指南](https://www.rop.gov.om/pdfs/services/ServicesGuide.pdf#page=139) · [阿曼著作权法](https://www.wipo.int/wipolex/en/text/589897) · [斯洛伐克外交部指引](https://www.mzv.sk/en/web/ottawa-en/visa-and-services/citizens-from-visa-required-countries-schengen-visa) · [斯洛伐克著作权法](https://static.slov-lex.sk/pdf/SK/ZZ/2015/185/ZZ_2015_185_20260901.pdf#page=3) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）和人口取自世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为沙特阿拉伯 6.817、阿曼 6.197、斯洛伐克 6.255。按 CC BY 4.0 和各自适用条款署名。[GDP API](https://api.worldbank.org/v2/country/OMN;SAU;SVK/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/OMN;SAU;SVK/indicator/SP.POP.TOTL?date=2025&format=json) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 中国大陆签发的普通护照赴香港旅游按通行证及签注规则归类，赴台湾短期独立旅游按另外的入境许可规则归类。菲律宾 14 天免签限指定机场。摩尔多瓦普通护照赴申根短停的免签适用于符合条件的生物识别护照。[香港入境事务处](https://www.immd.gov.hk/eng/services/visas/overseas-chinese-entry-arrangement.html) · [台湾入境许可指引](https://talent.nat.gov.tw/en/visa/tourist-entry-permit) · [菲律宾入境政策](https://evisa.gov.ph/page/policy?l1=Non-Immigrant+Visas) · [申根签证条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng)
- 蒙古及此前暂缓目的地按政府决议、当期指标工作簿和开放数据目录复核。[蒙古移民局公告](https://immigration.gov.mn/en/articles/537/) · [34 个签发地决议](https://legalinfo.mn/mn/detail?lawId=16532489409601) · [韩国免签决议](https://legalinfo.mn/mn/detail?lawId=16468624994391) · [文莱开放数据目录](https://www.data.gov.bn/) · [新加坡 ICA 条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 科威特、巴林和匈牙利核验与签发地扩围

2026-12-29 核验后，覆盖 **82 个护照签发地、55 个旅行目的地、4,457 条跨境入境关系**。新增科威特、巴林、匈牙利三个目的地，以及乌克兰和斯里兰卡普通护照两个签发地。本批新增 346 条入境关系和 9 个指标值，并更新蒙古 35 条临时免签规则的到期日。仍按国家及地区的普通护照及短期独立旅游入境政策统计。乌克兰护照的比较使用目的地的入境规则，实际航线与本地出境要求另行适用。

| 核验对象 | 结论 |
| --- | --- |
| 科威特 | 海合会签发地免签。内政部公布的资格名单允许普通护照在科威特国际机场办理落地签，也可提前申请电子签。单次旅游签自入境起最多 90 天。其余签发地按领事或担保办理路径归类，并区分依赖海合会居留证的资格。 |
| 巴林 | 海合会签发地免签。结合口岸指引、资格名单和领事说明区分无需担保人的落地签、电子签和需要额外签证或居留文件的落地签路径。仅为已核实的具体签证记录停留天数。 |
| 匈牙利 | 采用共同申根短停和欧洲人员自由流动规则。乌克兰符合条件的生物识别普通护照可在任意 180 天内免签停留最多 90 天，斯里兰卡普通护照须事先办理申根短停签证。 |
| 蒙古临时免签 | 蒙古第 498 号决议把 34 个签发地的 30 天免签延长至 2028-12-31。韩国驻蒙古使馆公告确认，韩国普通护照的 90 天旅游免签单独延长至 2027-12-31。两项的停留上限均按各自公布的期限记录。 |
| 此前暂缓的目的地 | 卡塔尔、土库曼斯坦、马尔代夫、不丹和文莱仍缺 2023–2025 年同口径幸福评分。新加坡、马来西亚和文莱的完整官方签证名单仍缺明确的再发布依据。 |

- 按科威特第 75/2019 号著作权法第 4 条、巴林第 22/2006 号著作权法第 4 条和匈牙利第 LXXVI/1999 号著作权法第 1 条第 4 款，独立归类公布的官方规则和事实。申根数据遵循 EUR-Lex 再用条款。三个新目的地采用 Natural Earth v5.1.2 公共领域 1:50m 地图单元。[科威特旅游签证指引](https://kuwaitvisa.moi.gov.kw/tourist-visa-instructions) · [科威特著作权法](https://www.wipo.int/wipolex/en/legislation/details/19908) · [巴林口岸服务](https://www.npra.gov.bh/en/services/port-services/) · [巴林电子签名单](https://www.evisa.gov.bh/list-of-online-visa-country.html) · [巴林著作权法](https://www.wipo.int/wipolex/en/text/569763) · [匈牙利领事指引](https://losangeles.mfa.gov.hu/en/visa-for-stays-up-to-90-days) · [匈牙利著作权法](https://www.wipo.int/wipolex/en/legislation/details/24101) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）和人口取自世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为科威特 6.543、巴林 6.254、匈牙利 5.937。按 CC BY 4.0 和各自适用条款署名。[GDP API](https://api.worldbank.org/v2/country/BHR;HUN;KWT/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/BHR;HUN;KWT/indicator/SP.POP.TOTL?date=2025&format=json) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 按蒙古法律登记库的生效决议写入 34 条延期。韩国的日期按韩国驻蒙古使馆公告及其公开转载复核。旧快照仍按其当时的核验日期重现历史规则。[蒙古第 498 号决议](https://legalinfo.mn/mn/detail?lawId=17977881221482) · [蒙古现行合并决议](https://legalinfo.mn/mn/detail?lawId=16532489409601) · [韩国驻蒙古使馆公告](https://www.facebook.com/korembmng/posts/pfbid02GW2zDaBXxPPSjHAPLaB2yqe2mPsyXrEwaP2d3EfE7bjEDd5PM4bV9nm2ACvHYpszl) · [使馆公告转载](https://ikon.mn/n/3sh9)
- 新加坡、马来西亚和文莱复查政府开放数据目录与适用条款。幸福评分复查当期原始工作簿。[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets) · [文莱开放数据目录](https://www.data.gov.bn/)

### 约旦、以色列和罗马尼亚核验与签发地扩围

2026-12-30 核验后，覆盖 **84 个护照签发地、58 个旅行目的地、4,816 条跨境入境关系**。新增约旦、以色列和罗马尼亚三个目的地，以及以色列和圣马力诺两个普通护照签发地。本批增加 359 条入境关系和 9 个指标值。按国家及地区统计，采用普通护照持有人搭乘商业航班进行短期独立旅游的口径。

| 核验对象 | 结论 |
| --- | --- |
| 约旦 | 结合内政部的事先批准名单、后续公告及旅游局机场签证指引，区分免签、落地签和须事先办理。对阿尔巴尼亚、摩尔多瓦和越南采用内政部更新后的落地签规则。土耳其和阿联酋普通护照按各自外交部确认的短期免签规则处理。 |
| 以色列 | 对符合免签条件的普通护照单独标记 ETA-IL。摩尔多瓦的 ETA-IL 路径限生物识别普通护照。根据移民部门和领事机构公布的资格区分 B/2 电子签与须事先办理的访客签证。印度和斯里兰卡的领事公告列有居住地条件。 |
| 罗马尼亚 | 采用共同申根短停及欧洲人员自由流动规则。以色列和圣马力诺的普通护照可按申根短停规则免签，印度和斯里兰卡普通护照须事先办理短停签证。 |
| 此前暂缓的目的地 | 卡塔尔、土库曼斯坦、马尔代夫、不丹和文莱仍缺 2023–2025 年同口径幸福评分。新加坡、马来西亚和文莱的完整官方签证名单仍缺明确的再发布依据。 |

- 约旦和以色列的入境数据使用独立归类的政策事实。再发布依据为约旦著作权法第 7 条及以色列著作权法第 5、6 条。以色列 B/2 电子签扩围按领事公告记录，个案仍以官方申请结果为准。[约旦内政部入境分类](https://moi.gov.jo/en/pages/restricted_and_non_restricted_countries_nationalities) · [约旦旅游局签证指引](https://de.visitjordan.com/page/4/visas-to-jordan/) · [约旦著作权法](https://www.wipo.int/wipolex/en/text/495545) · [以色列外交部签证要求](https://www.gov.il/en/departments/dynamiccollectors/ashrotzarim?skip=0) · [ETA-IL 官方说明](https://israel-entry.piba.gov.il/learn-about) · [B/2 电子签扩围公告](https://embassies.gov.il/singapore/en/announcements/notice-regarding-b-2-tourist-visa-application-evisa) · [以色列著作权法](https://main.knesset.gov.il/Activity/Legislation/Laws/Pages/LawPrimary.aspx?lawitemid=2000641&t=lawlaws)
- 罗马尼亚规则按罗马尼亚著作权法第 9 条和 EUR-Lex 再用条款归类。三个目的地地图使用 Natural Earth v5.1.2 的公共领域 1:50m 地图单元。[罗马尼亚外交部签证指引](https://eviza.mae.ro/FAQ) · [罗马尼亚著作权法](https://www.wipo.int/wipolex/en/law/neighboring_rights_romania) · [欧盟短停签证法规](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- GDP（现价美元）和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为约旦 4.478、以色列 7.187、罗马尼亚 6.629。两套指标按 CC BY 4.0 及各自适用条款署名。[GDP API](https://api.worldbank.org/v2/country/ISR;JOR;ROU/indicator/NY.GDP.MKTP.CD?date=2025&format=json) · [人口 API](https://api.worldbank.org/v2/country/ISR;JOR;ROU/indicator/SP.POP.TOTL?date=2025&format=json) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/)
- 复查政府开放数据目录、使用条款和本期幸福评分原始工作簿，记录暂缓依据。[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets) · [文莱开放数据目录](https://www.data.gov.bn/)

### 黎巴嫩、伊拉克和保加利亚核验与签发地扩围

2026-12-30 核验后，覆盖 **86 个护照签发地、61 个旅行目的地、5,188 条跨境入境关系**。新增黎巴嫩、伊拉克和保加利亚三个目的地，以及黎巴嫩和白俄罗斯两个普通护照签发地。本批新增 372 条跨境入境关系和 9 个指标值。继续按国家及地区的普通护照短期独立航空旅游规则统计。

| 核验对象 | 结论 |
| --- | --- |
| 黎巴嫩 | 依据黎巴嫩安全总局和领事机构公布的规则区分免签、落地签和事先办签。海合会普通护照适用旅游免签，约旦护照须载有国民编号。多地普通护照可在贝鲁特办理一个月落地签，土耳其普通护照按双边短期免签协定处理。 |
| 伊拉克 | 采用巴格达、巴士拉和纳杰夫的联邦机场入境规则。电子签资格、免事先办签安排和年龄条件按发布方说明记录。土耳其普通护照的旅游条件按年龄区分。地图和指标使用伊拉克的全国口径，库尔德自治区专用签证只在该地区适用。[马来西亚外交部落地签说明](https://www.kln.gov.my/web/irq_baghdad/requirement_malaysians) · [土耳其外交部伊拉克签证说明](https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa/default.tr.mfa) |
| 保加利亚 | 采用共同申根短停规则和欧洲人员自由流动规则。以色列普通护照可按申根短停规则免签，黎巴嫩和白俄罗斯普通护照须事先取得短停签证。 |
| 此前暂缓的目的地 | 新加坡、马来西亚和文莱的完整官方签证名单仍缺明确的再发布依据。卡塔尔、土库曼斯坦、马尔代夫、不丹和文莱仍缺 2023–2025 年同口径幸福评分。 |

- 黎巴嫩和伊拉克的入境数据采用独立归类的政策事实。黎巴嫩著作权法第 4 条排除官方决定和事实数据。伊拉克著作权法第 6 条对官方文件汇编中的原创选择或编排提供保护，PassMix 使用原始规则中的事实并独立编排。保加利亚规则采用其著作权法第 4 条及 EUR-Lex 再用条款。[黎巴嫩安全总局](https://www.general-security.gov.lb/en/posts/38) · [黎巴嫩著作权法](https://www.wipo.int/wipolex/en/legislation/details/2786) · [伊拉克联邦电子签门户](https://evisa.iq/en/Instructions) · [伊拉克外国人居留法](https://moj.gov.iq/upload/pdf/dd.pdf#page=5) · [伊拉克著作权法](https://www.wipo.int/wipolex/en/text/591148) · [联邦机场操作指引](https://www.rj.com/ar/travel-requirements-and-restrictions) · [保加利亚外交部](https://mfa.bg/en/services-travel/consular-services/travel-bulgaria/visa-bulgaria) · [保加利亚著作权法](https://www.cem.bg/files/1707898572_copyright_and_neighbouring_rights_act_01122023.pdf) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)
- 三个目的地的 GDP（现价美元）和人口均采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价分别为黎巴嫩 3.723、伊拉克 5.212、保加利亚 5.703。两套指标按 CC BY 4.0 及各自适用条款署名。地图采用 Natural Earth v5.1.2 公共领域 1:50m 地图单元。[GDP API](https://api.worldbank.org/v2/country/BGR;IRQ;LBN/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2) · [人口 API](https://api.worldbank.org/v2/country/BGR;IRQ;LBN/indicator/SP.POP.TOTL?date=2025&format=json&source=2) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据共享许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 复查此前暂缓目的地的开放数据目录、适用条件及本期幸福评分原始工作簿。[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets) · [文莱开放数据使用条款](https://www.data.gov.bn/data-policy-terms-of-use/)

### 伊朗、叙利亚和克罗地亚核验与签发地扩围

2026-12-30 核验后，覆盖 **88 个护照签发地、63 个旅行目的地、5,484 条跨境入境关系**。新增伊朗、克罗地亚两个目的地，以及伊朗、俄罗斯两个普通护照签发地。本批新增 296 条跨境入境关系和 6 个指标值。继续按国家及地区的普通护照短期独立航空旅游规则统计。

| 核验对象 | 结论 |
| --- | --- |
| 伊朗 | 按本土国际机场的规则区分短期免签、机场签证、事先签证和需额外条件的路径。中国内地、香港和澳门普通护照适用独立的 21 天豁免。克罗地亚等签发地适用 15 天旅游豁免。印度普通护照免签已暂停。英、美、加普通护照的旅游办签适用旅行社、向导或担保条件。 |
| 克罗地亚 | 采用共同申根短停及欧洲人员自由流动规则。伊朗和俄罗斯普通护照按事先申根签证归类。 |
| 叙利亚 | 叙方已公告部分护照先前批准要求的调整。世界银行 WDI 2025 年名义 GDP 字段为空，WHR 2026 工作簿中叙利亚最新一笔生活评价截至 2018 年，因此暂缓加入目的地。 |
| 此前暂缓的目的地 | 新加坡、马来西亚和文莱的完整官方签证名单仍缺明确的再发布依据。卡塔尔、土库曼斯坦、马尔代夫、不丹和文莱仍缺 2023–2025 年同口径幸福评分。 |

- 伊朗签证条目使用独立整理的资格、口岸与停留期限等事实。伊朗著作权法第 1–2 条界定作品保护范围，项目自行编排和表述政策事实。克罗地亚按本国官方文件的版权规则及 EUR-Lex 再用条款记录申根要求。[伊朗外交部签证门户](https://evisa.mfa.ir/en/) · [机场签证官方流程](https://evisa.mfa.ir/en/visa-arrival/) · [伊朗驻香港总领馆](https://hongkong.mfa.gov.ir/en/generalcategoryservices/11765) · [印度外交部暂停免签公告](https://www.mea.gov.in/Images/AaR-2025/bengali-ASV-1711.pdf) · [伊朗著作权法](https://www.wipo.int/wipolex/en/text/495363) · [克罗地亚外交部](https://mvep.gov.hr/sub-page/180451?big=1) · [克罗地亚知识产权局](https://www.dziv.hr/en/intellectual-property-protection/copyright/copyright-work/protected-by-copyright/) · [欧盟理事会决定 2022/2451](https://eur-lex.europa.eu/eli/dec/2022/2451) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)
- 新增签发地的条目按目的地的现行规则归类。俄罗斯普通护照赴约旦和沙特阿拉伯的双边短停免签已生效。芬兰、挪威、捷克、丹麦和波兰的普通独立旅游限制单独记录。伊朗普通护照的美国访客签证暂停及例外按现行公告记录。[约旦官方新闻社](https://petra.gov.jo/dpi11f/index.php/en/news/jordan-promotes-tourism-opportunities-in-russia-highlights-visa-free-travel) · [沙特官方通讯社](https://www.spa.gov.sa/fa/N2582727) · [芬兰外交部](https://um.fi/current-affairs/-/asset_publisher/gc654PySnjTX/content/id/132113146) · [挪威移民局](https://www.udi.no/en/information-ukraine-and-russia/information-for-russian-nationals/) · [美国国务院](https://travel.state.gov/en/newsroom/visas/2026/suspension-of-visa-issuance-to-foreign-nationals-to-protect-the-security-of-the-united-states.html)
- GDP（现价美元）和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为伊朗 5.151、克罗地亚 6.009。两套指标按 CC BY 4.0 及各自适用条款署名。地图采用 Natural Earth v5.1.2 的公共领域 1:50m 地图单元。[GDP API](https://api.worldbank.org/v2/country/HRV;IRN;SYR/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2&per_page=100) · [人口 API](https://api.worldbank.org/v2/country/HRV;IRN;SYR/indicator/SP.POP.TOTL?date=2025&format=json&source=2&per_page=100) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [地图使用条款](https://www.naturalearthdata.com/about/terms-of-use/) · [叙利亚入境公告](https://sana.sy/en/politics/2358517/)
- 复查此前暂缓目的地的适用条款和开放数据目录。马来西亚目录已公布抵达人数等统计，但未找到可覆盖普通护照签证规则的同类开放数据集。[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [新加坡开放数据许可](https://data.gov.sg/open-data-licence) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets) · [文莱开放数据使用条款](https://www.data.gov.bn/data-policy-terms-of-use/)

### 中国内地、斯洛文尼亚和伊拉克护照

2026-12-30 核验后，覆盖 **89 个普通护照签发地、65 个旅行目的地、5,722 条跨境入境关系**。新增中国内地和斯洛文尼亚两个旅行目的地、伊拉克一个普通护照签发地，共新增 238 条入境关系和 6 个指标值。入境统计继续按国家及地区，以 18–64 岁旅客持一本普通护照搭乘民航短期独立旅游为基准。

- 中国内地采用通用航空入境规则。49 个国家的普通护照可按单方面免签政策停留不超过 30 天，政策有效至 2028-12-31。文莱普通护照的同类豁免未设结束日期。双边协定按普通护照的适用范围记录。港澳居民和台湾居民适用各自的内地或大陆通行证安排。过境免签、指定区域免签和团队旅游属于其他入境路径。项目依据《中华人民共和国著作权法》第五条，独立整理官方政策的适用范围、期限和证件要求。[国家移民管理局延期公告](https://en.nia.gov.cn/n147418/n147463/c243290/content.html) · [免签问答](https://www.nia.gov.cn/n741440/n741577/c1829939/content.html) · [双边协定](https://cs.mfa.gov.cn/zggmcgx/cgqzapecswlxk/ylb/202607/t20260716_11984014.html) · [港澳居民通行证](https://www.nia.gov.cn/n741445/n741604/n1787219/n1795772/c1792480/content.html) · [台湾居民通行证](https://www.nia.gov.cn/n794014/n1050181/n1050489/c1751080/content.html) · [著作权法](https://www.wipo.int/wipolex/en/legislation/details/21065)
- 斯洛文尼亚使用申根共同短停和欧洲人员自由流动规则。格鲁吉亚普通生物识别护照仍适用短停免签，伊拉克和俄罗斯普通护照须提前办理申根签证。出入境要求依据斯洛文尼亚官方文本和欧盟法规独立归类，使用斯洛文尼亚《版权及相关权利法》第九条的官方文本例外及 EUR-Lex 的 CC BY 4.0 再用条款。[斯洛文尼亚政府](https://www.gov.si/en/topics/entry-and-residence/) · [伊拉克护照说明](https://www.gov.si/en/countries/iraq/for-iraqi-citizens/) · [格鲁吉亚护照说明](https://www.gov.si/en/countries/georgia/for-georgian-citizens/) · [斯洛文尼亚法令数据库](https://pisrs.si/pregledPredpisa?id=ZAKO403) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)
- 伊拉克普通护照新增前往 64 个旅行目的地的入境条目。约旦采用常态的事先审批要求，旧航空管制期间的临时落地措施不适用。黎巴嫩的一月落地签证、土耳其以 50 岁为界的免签条件、亚美尼亚的邀请要求和丹麦第五组的特别限制分别记录。[约旦内政部](https://www.moi.gov.jo/en/pages/restricted_and_non_restricted_countries_nationalities) · [黎巴嫩安全总局](https://www.general-security.gov.lb/en/operations/details/38) · [土耳其外交部](https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa) · [亚美尼亚外交部](https://www.mfa.am/en/visa/) · [丹麦移民局](https://nyidanmark.dk/en-GB/You-want-to-apply/Short-stay-visa/Private-visits-and-tourist-visits-)
- GDP（现价美元）及人口使用世界银行 WDI 2025 年数据。幸福评分使用 WHR 2026 工作簿中 2023–2025 年平均生活评价，中国内地为 6.074，斯洛文尼亚为 6.868。指标依 CC BY 4.0 和数据提供方条款署名。两个地图单元来自 Natural Earth v5.1.2 公共领域底图。[GDP API](https://api.worldbank.org/v2/country/CHN;SVN/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2&per_page=100) · [人口 API](https://api.worldbank.org/v2/country/CHN;SVN/indicator/SP.POP.TOTL?date=2025&format=json&source=2&per_page=100) · [世界银行再用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 新加坡及马来西亚仍待确认官方签证名单的公开再发布许可。叙利亚、卡塔尔、土库曼斯坦、马尔代夫、不丹和文莱缺少符合统一统计期的 WHR 生活评价，本批继续暂缓作为目的地。[新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [马来西亚移民局签证政策](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [WHR 工作簿](https://files.worldhappiness.report/WHR26_Data_Figure_2.1.xlsx)

### 爱沙尼亚、拉脱维亚、立陶宛和孟加拉国护照

2026-12-30 核验后，覆盖 **90 个普通护照签发地、68 个旅行目的地、6,053 条跨境入境关系**。新增爱沙尼亚、拉脱维亚、立陶宛三个旅行目的地，以及孟加拉国一个普通护照签发地，共新增 331 条入境关系和 9 项指标数据。

- 三个波罗的海目的地适用申根共同短停规则和欧洲人员自由流动规则，按各自的国际机场入境政策记录。爱沙尼亚对俄罗斯普通护照的申根外部边境入境和对白俄罗斯护照的领事受理情况分别标注。拉脱维亚现行第 669 号条例区分俄罗斯护照的入境限制与白俄罗斯护照的签证受理限制。立陶宛对这两类护照的签证申请设有特别条件。适用格鲁吉亚普通生物识别护照的申根免签按 90 天／180 天归类。依据三地版权法的官方文本条款和 EUR-Lex 的 CC BY 4.0 再用条款，项目独立整理政策事实。[爱沙尼亚外交部](https://vm.ee/en/consular-visa-and-travel-information/visa-information/who-does-not-need-visa-visit-estonia) · [爱沙尼亚现行命令](https://www.riigiteataja.ee/en/tolge/pdf/529012026002) · [拉脱维亚第 669 号条例](https://likumi.lv/ta/id/372389) · [立陶宛签证限制](https://ru.mfa.lt/en/travel-and-residence/coming-to-lithuania/visas/117) · [爱沙尼亚版权法](https://www.riigiteataja.ee/public-api/api/v1/en/akt/520102025003/blob-html) · [拉脱维亚版权法](https://likumi.lv/ta/en/en/id/5138-copyright-law) · [立陶宛版权法](https://e-seimas.lrs.lt/rs/legalact/TAD/TAIS.87985/) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)
- 拉脱维亚要求适用旅客至少提前 48 小时提交电子旅行申报，表单提交后无需另行取得入境许可。项目在政策详情标注申报时间和适用范围，免签与事先签证的分类仍按入境规定计算。[拉脱维亚外交部申报说明](https://www.mfa.gov.lv/en/electronic-travel-declaration)
- 孟加拉国普通护照新增 67 个外地旅行目的地的入境条目。印度采用已恢复受理的普通旅游签证渠道，通用电子签证名单的国籍条目不足以确认旅游子类，尼泊尔记录机场落地签证和南亚区域合作联盟首次赴尼待遇。丹麦第四组签证条件、土耳其电子签证的第三地证件条件和美国访客签证保证金分别标注。[印度高级专员公署公告报道](https://www.bssnews.net/tourism/399640) · [印度旅游电子签证收费表](https://indianvisaonline.gov.in/evisa/images/Etourist_fee_final.pdf) · [尼泊尔移民局](https://www.immigration.gov.np/en/page/visa-on-arrival) · [丹麦移民局](https://nyidanmark.dk/en-GB/You-want-to-apply/Short-stay-visa/Private-visits-and-tourist-visits-) · [土耳其外交部](https://www.mfa.gov.tr/yabancilarin-tabi-oldugu-vize-rejimi.tr.mfa) · [美国国务院](https://travel.state.gov/en/newsroom/visas/2026/countries-subject-to-visa-bonds.html)
- 各地 GDP（现价美元）和人口采用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年平均生活评价为爱沙尼亚 6.410、拉脱维亚 6.365、立陶宛 6.704。按 CC BY 4.0 及数据提供方适用条款署名。地图使用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。新加坡和马来西亚的签证名单仍待确认公开再发布许可。[GDP API](https://api.worldbank.org/v2/country/EST;LTU;LVA/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2&per_page=100) · [人口 API](https://api.worldbank.org/v2/country/EST;LTU;LVA/indicator/SP.POP.TOTL?date=2025&format=json&source=2&per_page=100) · [世界银行使用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/) · [新加坡 ICA 使用条款](https://www.ica.gov.sg/terms-of-use) · [马来西亚移民局](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/)

### 塞浦路斯、马耳他、马来西亚和巴基斯坦护照

2026-12-30 核验后，覆盖 **91 个普通护照签发地、70 个旅行目的地、6,300 条跨境入境关系**。本批纳入塞浦路斯和马耳他两个旅行目的地，以及巴基斯坦一个普通护照签发地，新增 247 条入境关系和 6 项指标数据。

- 塞浦路斯采用塞浦路斯共和国的国家短停规则，地图和入境比较覆盖拉纳卡与帕福斯机场的政策。欧盟委员会于 2026-12-01 建议推进完整加入申根，内部边境检查的解除仍取决于欧盟理事会的生效决定。本期按塞浦路斯独立的 90 天／180 天口径记录，继续采用欧盟共同签证国籍名单，土耳其及阿塞拜疆普通护照的领事办理要求单独标注。[塞浦路斯出入境说明](https://www.gov.cy/en/information/theoriseis-eisodou/) · [认可入境口岸](https://www.gov.cy/mfa/en/documents/important-information-concerning-travel-to-the-turkish-occupied-area-of-cyprus/) · [领事签证说明](https://www.gov.cy/mfa-embassyathens/en/consular-services/visa-information/) · [加入申根进度](https://www.gov.cy/en/foreign-policy/european-commission-confirms-the-readiness-of-the-republic-of-cyprus-for-full-integration-into-the-schengen-area/)
- 马耳他适用申根共同短停规则及欧洲人员自由流动规则。两地的国籍签证规则以 EUR-Lex 发布的《条例（EU）2018/1806》为依据，并与各主管机关交叉核对。EU 内容按 CC BY 4.0 准许再使用，国家办理流程采用项目自行表述的政策事实。[马耳他 Identità](https://identita.gov.mt/central-visa-unit-visa-application-requirements-for-a-visa/) · [欧盟条例](https://eur-lex.europa.eu/eli/reg/2018/1806/2025-12-30/eng) · [EUR-Lex 再用条款](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en)
- 巴基斯坦普通护照新增 69 个境外目的地的条目。印度暂停普通旅游签证服务及中国内地的团队旅游签证条件按特别限制归类。英国普通访客签证需预先申请并办理生物信息采集，签发结果采用电子形式。阿塞拜疆记录为普通护照可申请的电子签证。[印度签证通知](https://cdn.s3waas.gov.in/s322fb0cee7e1f3bde58293de743871417/uploads/2025/05/2025050590.pdf#page=1) · [中国驻巴基斯坦使馆](https://pk.china-embassy.gov.cn/eng/lsfw/va/202504/t20250428_11606290.htm) · [英国政府](https://www.gov.uk/government/news/pakistani-visitors-to-the-uk-can-now-use-evisas) · [阿塞拜疆 ASAN 签证门户](https://www.evisa.gov.az/en/countries)
- 塞浦路斯、马耳他与马来西亚均有 WDI 2025 年现价美元 GDP 和总人口数据。WHR 2026 的 2023–2025 年平均生活评价分别为塞浦路斯 6.126、马耳他 6.436、马来西亚 6.005。两项已纳入目的地的指标按各自的 CC BY 4.0 条款署名，地图采用 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。马来西亚移民局公布了签证名单，开放数据目录许可覆盖平台上的数据集，目前未找到覆盖这份签证名单的授权，因此暂缓作为旅行目的地收录。[GDP API](https://api.worldbank.org/v2/country/CYP;MLT;MYS/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2&per_page=100) · [人口 API](https://api.worldbank.org/v2/country/CYP;MLT;MYS/indicator/SP.POP.TOTL?date=2025&format=json&source=2&per_page=100) · [世界银行数据使用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [地图使用条款](https://www.naturalearthdata.com/about/terms-of-use/) · [马来西亚移民局签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 塞尔维亚、黑山、阿尔巴尼亚和东帝汶护照

2026-12-30 核验后，覆盖 **92 个普通护照签发地、73 个旅行目的地、6,643 条跨境入境关系**。新增塞尔维亚、黑山和阿尔巴尼亚三个旅行目的地，以及东帝汶普通护照签发地，新增 343 条入境关系和 9 项指标数据。

- 塞尔维亚按外交部各护照签发地的普通护照规定归类，并记录短期 C 类签证的事先申请要求。电子签证签发资格由塞方门户按签发地判定。地图合并 Natural Earth 的塞尔维亚及伏伊伏丁那地图单元，对应塞尔维亚入境规则适用的机场。政策字段依据《版权及相关权利法》第六条涉及的官方材料，由 PassMix 独立整理。[塞尔维亚外交部签证规则](https://www.mfa.gov.rs/en/citizens/travel-serbia/visa-requirements) · [官方申请门户](https://welcometoserbia.gov.rs/help) · [版权法](https://slgl.pravno-informacioni-sistem.rs/api/Prins/viewAct/763955#page=125)
- 黑山采用 2026-11-01 开始适用的第 158/2026 号官方公报签证条例。白俄罗斯、中国内地、俄罗斯、沙特阿拉伯和土耳其普通护照按事先签证归类。政策依据官方条例和外交部说明整理，适用黑山版权法对立法、行政和司法官方文本的规定。[黑山官方公报](https://www.sluzbenilist.me/propisi/399550) · [外交部说明](https://www.gov.me/en/article/montenegro-fully-aligns-its-visa-policy-with-the-european-union-citizens-of-numerous-countries-can-now-apply-for-a-montenegrin-visa) · [官方版权说明](https://www.gov.me/en/article/copyright-and-related-rights-2)
- 阿尔巴尼亚依据第 858 号内阁决定及修订，结合外交部说明整理。沙特阿拉伯和卡塔尔普通护照的 2026 年旅游免签截至 12 月 31 日，来源文件同时登记免签期后的常规 C 类签证路径。已发布快照按其核验日期显示。官方法规的再用依据为《版权及相关权利法》第十二条。[阿尔巴尼亚外交部](https://punetejashtme.gov.al/en/regjimi-i-vizave-per-te-huajt/) · [签证条例及附件](https://qbz.gov.al/pdf/137772488624fa856ca7f8323a19ac69aa244406ef4b87b42db658945e738016.pdf#page=18) · [政务电子签证](https://e-visa.al/) · [版权法及修订](https://qbz.gov.al/akt/62751)
- 东帝汶普通护照新增前往 73 个目的地的条目。泰国和老挝按已生效的双边旅游免签记录，越南仍按电子签证归类，已签署的普通护照免签协定尚未确认生效日期。[欧盟短停免签协议](https://eur-lex.europa.eu/eli/agree_internation/2015/1030/oj/eng) · [泰国使馆生效通知](https://dili.thaiembassy.org/en/content/the-entry-into-force-of-the-agreement-on-visa-exem?cate=6107b8c1cea170579927f292) · [老挝国家通讯社](https://kpl.gov.la/detail.aspx?id=94709) · [越南外交部免签协定清单](https://mofa.gov.vn/tin-chi-tiet/chi-tiet/danh-muc-mien-thi-thuc-cua-viet-nam-voi-cac-nuoc-cap-nhat-den-thang-112026--63578-596.html)
- 三地 GDP 和人口分别采用世界银行 WDI 2025 年现价美元和总人口数据，幸福评分采用 WHR 2026 发布的 2023–2025 年平均生活评价。塞尔维亚为 6.691、黑山为 6.139、阿尔巴尼亚为 5.662。指标依适用的 CC BY 4.0 条款署名，地图来自 Natural Earth v5.1.2 公共领域的 1:50m 地图单元。马来西亚移民局签证名单仍缺明确的公开再发布许可，暂缓作为目的地。[GDP API](https://api.worldbank.org/v2/country/ALB;MNE;SRB/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2&per_page=100) · [人口 API](https://api.worldbank.org/v2/country/ALB;MNE;SRB/indicator/SP.POP.TOTL?date=2025&format=json&source=2&per_page=100) · [世界银行使用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/) · [马来西亚移民局](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 波黑、北马其顿、科索沃和缅甸护照

以 2027-01-01 为快照有效日期，覆盖 **93 个普通护照签发地、76 个旅行目的地、6,993 条跨境入境关系**。本批新增 350 条入境关系和 9 项指标数据。地图按机场入境规则显示，科索沃沿用世界银行指标代码 `XKX`，将 Natural Earth 的 `KOS` 地图单元映射到同一目的地。

- 波黑依据《签证决定》及后续修订整理。第 37/26 号公报规定巴林、阿曼和沙特阿拉伯普通护照的 2026 年季节免签截至 9 月 30 日。现将这三个签发地归为事先签证。官方法规的再用依据为《版权及相关权利法》第 8 条。[波黑安全部签证说明](https://msb.gov.ba/en/information-for-foreigners) · [官方公报第 37/26 号](https://sluzbenilist.ba/page/akt/Wi2t0dd7Lq4%3D) · [版权法](https://www.wipo.int/wipolex/en/legislation/details/5932)
- 北马其顿采用外交部签证查询、欧委会 2026 年签证政策评估及各护照签发地的官方说明。含身分证字号的台湾普通护照免签至 2030 年 3 月 31 日。政策事实依据《版权及相关权利法》第 16 条独立整理。[外交部签证查询](https://mfa.gov.mk/en-GB/konzularni-uslugi/dali-ti-e-potrebna-viza) · [欧委会报告](https://data.consilium.europa.eu/doc/document/ST-15404-2026-ADD-8/en/pdf#page=52) · [台湾领事事务局](https://www.boca.gov.tw/sp-foof-countrycp-03-157-c2416-02-1.html) · [版权法](https://www.wipo.int/wipolex/en/legislation/details/10641)
- 科索沃采用 2026 年 11 月第 16/11 号政府决定的免签附件和领事部门公布的证件例外。波黑的免签决定明确要求有效生物识别身份证，列为有条件入境。台湾普通护照持有人需至少提前两周通知领事机构。官方法规的再用依据为第 08/L-205 号法律第 6 条。[合并免签附件](https://kryeministri.rks-gov.net/wp-content/uploads/2026/11/Vendimi-Nr-16-11-dt-16.11.2026.pdf) · [波黑证件决定](https://kryeministri.rks-gov.net/wp-content/uploads/2024/12/Decision-237.pdf) · [领事证件例外](https://arkivi.mfa-ks.net/en/sherbimet_konsullore/505/kategorit-e-veanta-t-liruara-nga-viza/505.html) · [版权法](https://gzk.rks-gov.net/ActDetail.aspx?ActID=83132&langid=2)
- 缅甸普通护照新增前往 76 个目的地的记录。赴泰国抵达国际机场可免签 14 天，赴越南旅游可免签 30 天。双边免签事实依据缅甸外交部及目的地主管部门资料整理，缅甸版权法第 16 条适用于政策事实。[缅甸外交部](https://www.mofa.gov.mm/wp-content/uploads/2026/01/Visa-Extension-Update.pdf#page=1) · [泰国使馆](https://doha.thaiembassy.org/en/publicservice/tourist-visa-exemption-visa-on-arrival?cate=5d7e40bb15e39c032c006dba&menu=5d7e6a3f15e39c032c006e59) · [越南外交部](https://vnembassy-yangon.mofa.gov.vn/vi/web/guest/tin-chi-tiet/chi-tiet/viet-nam-39-s-visa-exemption-list-57163-172.html) · [缅甸版权法](https://commerce.gov.mm/sites/default/files/documents/2022/09/15-2019%20Copyright%20Law.pdf#page=14)
- 波黑、北马其顿和科索沃的 GDP 和人口采用世界发展指标 2025 年数据。三地幸福评分分别为 6.381、5.719 和 6.910，采用 WHR 2026 的 2023–2025 年平均生活评价。指标依据适用的 CC BY 4.0 条款署名，地图使用 Natural Earth v5.1.2 公共领域地图。[GDP API](https://api.worldbank.org/v2/country/BIH;MKD;XKX/indicator/NY.GDP.MKTP.CD?format=json&date=2025&source=2&per_page=100) · [人口 API](https://api.worldbank.org/v2/country/BIH;MKD;XKX/indicator/SP.POP.TOTL?format=json&date=2025&source=2&per_page=100) · [世界银行使用条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 阿尔巴尼亚对卡塔尔和沙特阿拉伯普通护照的 2026 年旅游免签已到期。新快照自 2027 年 1 月 1 日显示常规电子签证，历史分享仍按相应快照日期显示。马来西亚签证名单仍未查到明确再发布许可，暂缓作为旅行目的地。[阿尔巴尼亚外交部](https://punetejashtme.gov.al/en/regjimi-i-vizave-per-te-huajt/) · [马来西亚移民局](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 摩尔多瓦、白俄罗斯和土库曼斯坦护照

2027-01-01 快照覆盖 **94 个普通护照签发地、78 个旅行目的地、7,255 条跨境入境关系**，比上版新增 262 条入境关系。榜单继续采用商业航班短期观光入境口径。

- 摩尔多瓦以第 257/2013 号法律现行版和外交部官方签证说明为依据。纳入政府管理的机场入境规则，土库曼斯坦普通护照的短期电子签证需要符合邀请函要求。官方法规的再用依据为第 230/2022 号版权法第 8 条。[签证法律](https://www.legis.md/cautare/downloadpdf/151197) · [外交部签证规则](https://mfa.gov.md/en/content/visa-regime-foreigners) · [电子签证](https://www.evisa.gov.md/) · [版权法](https://agepi.gov.md/sites/default/files/law/national/l_230-2022_en.pdf#page=13)
- 白俄罗斯分别核对双边免签、指定机场免签及电子签证。欧洲部分签发地的陆路和铁路免签延长至 2027 年底，机场入境按各自适用规则计算。明斯克机场签证的邀请文件须提前提交。政策依据第 262-Z 号版权法第 7 条独立整理。[机场免签](https://mfa.gov.by/en/visa/freemove/airport/) · [双边免签](https://mfa.gov.by/en/visa/freemove/general/) · [陆路和铁路免签](https://mfa.gov.by/en/visa/freemove/europe/) · [电子签证](https://mfa.gov.by/en/visa/general/evisa/) · [明斯克机场签证](https://mfa.gov.by/en/visa/NationalAirportMinsk/) · [版权法](https://www.wipo.int/wipolex/ru/legislation/details/22302)
- 新增土库曼斯坦普通生物识别护照，覆盖 78 个旅行目的地。赴格鲁吉亚可免签一年，赴菲律宾短期访问可免签 30 天，赴阿塞拜疆可申请电子签证。签证条件依据目的地主管部门发布的规则整理。[土库曼斯坦移民局](https://migration.gov.tm/services/dasarky-biometriki-passport-tm-16847397726372478) · [格鲁吉亚领事服务](https://geoconsul.gov.ge/en/HtmlPage/html/View?id=25) · [菲律宾领事馆](https://newyorkpcg.org/pcgny/consular-services/visa/) · [阿塞拜疆电子签证](https://evisa.gov.az/en/countries)
- 核对了乌克兰外交部的入境签证规则、世界银行 2025 年 GDP 和人口，以及 WHR 2026 幸福评分 4.658。乌方航空通告 A0021/26 仍规定民航空域关闭，暂缓加入旅行目的地，保留乌克兰护照签发地。[乌克兰外交部](https://mfa.gov.ua/en/consular-affairs/entry-and-stay-foreigners-ukraine/entry-regime-ukraine-foreign-citizens) · [乌克兰版权法](https://zakon.rada.gov.ua/laws/show/2811-20#Text) · [EASA 航空通告](https://www.easa.europa.eu/en/domains/air-operations/czibs/czib-2022-01r14) · [世界银行乌克兰指标](https://data.worldbank.org/country/ukraine)
- 摩尔多瓦和白俄罗斯的 GDP 与人口均采用世界银行 WDI 2025 年数据。摩尔多瓦幸福评分采用 WHR 2026 的 2023–2025 年平均值 5.851，白俄罗斯同周期没有发布值。快照以 `BLR:happiness` 明确记录缺失值及出处，幸福度加权覆盖 77 个有值的目的地。其余指标仍校验完整性。指标依适用 CC BY 4.0 条款署名，地图使用 Natural Earth v5.1.2 公共领域地图。[摩尔多瓦 WDI](https://data.worldbank.org/country/moldova) · [白俄罗斯 WDI](https://data.worldbank.org/country/belarus) · [世界银行条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 马来西亚开放目录的入境人数数据标有 CC BY 4.0。签证资格名单仍未查到明确的再发布许可，因此暂缓作为旅行目的地。[移民局签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [开放目录入境统计](https://data.gov.my/data-catalogue/arrivals)

### 俄罗斯、土库曼斯坦、缅甸和叙利亚护照

以 2027-01-01 为有效日期，新增 360 条跨境入境关系。快照覆盖 **95 个普通护照签发地、81 个旅行目的地、7,615 条入境关系**。

- 俄罗斯按外交部普通护照清单和统一电子签证规则整理。统一电子签证最长停留 30 天。中国内地普通护照临时免签截至 2027-12-31，越南普通护照临时免签截至 2027-10-15，均在数据中登记截止日。乌克兰普通护照从第三地搭乘商业航班入境需使用指定的谢列梅捷沃机场。俄罗斯入境地图范围不含 Natural Earth 底图的克里米亚独立多边形。官方政策事实依据《民法典》第 1259 条独立整理。[俄外交部签证清单](https://www.kdmid.ru/cons/visas/conditions-of-entry-foreign-citizens-in-russian-federation/?from=immigrationservice.ru) · [统一电子签证](https://evisa.kdmid.ru/Home/Instruction?culture=en-US) · [俄罗斯交通部](https://mintrans.gov.ru/press-center/news/10913) · [俄《民法典》](https://rospatent.gov.ru/ru/documents/grazhdanskiy-kodeks-rossiyskoy-federacii-chast-chetvertaya/download#page=33)
- 土库曼斯坦已于 2026-10-01 开通游客电子签证。移民法修订取消电子签证的邀请函手续，土方使馆和英国官方最新操作指引仍要求游客通过旅行机构办理。本版归为有条件入境，条目提示核对担保要求。官方法规的再用依据为《版权及相关权利法》第 7 条。[移民法修订](https://www.turkmenistan.gov.tm/ru/post/94051/zakon-turkmenistana-o-vnesenii-dopolnenij-i-izmenenij-v-zakon-turkmenistana-o-migracii) · [移民局电子签证](https://migration.gov.tm/pages/e-visa%20system) · [土库曼斯坦驻英国使馆](https://uk.tmembassy.gov.tm/en/consular-services/visa-info) · [英国官方入境指引](https://www.gov.uk/foreign-travel-advice/turkmenistan/entry-requirements) · [版权法](https://www.wipo.int/wipolex/en/legislation/details/20204)
- 缅甸采用外交部双边免签名单、移民部门旅游电子签证及官方机场落地签试行公告。中国内地和印度普通护照的落地签试行截至 2027-08-29，日本、韩国和澳门普通护照截至 2027-10-20。两项试行结束后的常规电子签证规则另行登记。香港普通护照采用已核实的电子签证路径。再用依据为缅甸版权法第 16 条。[双边免签](https://www.mofa.gov.mm/consular-information/visa-free-travel/) · [旅游电子签证](https://evisa.moip.gov.mm/notice/tourist) · [中国内地及印度落地签](https://www.myanmargeneva.org/announcement-2/) · [日本、韩国及澳门落地签](https://www.myanmargeneva.org/announcement-3/) · [版权法](https://commerce.gov.mm/sites/default/files/documents/2022/09/15-2019%20Copyright%20Law.pdf#page=14)
- 叙利亚新增为普通护照签发地，覆盖 81 个旅行目的地。赴美国旅游受总统公告第 10998 号限制，赴尼泊尔须事先取得签证，赴越南可申请电子签证。各条目分别记录目的地主管部门的依据。[叙利亚护照办理](https://sana.sy/locals/2338322/) · [美国签证公告](https://travel.state.gov/en/newsroom/visas/2026/suspension-of-visa-issuance-to-foreign-nationals-to-protect-the-security-of-the-united-states.html) · [尼泊尔机场移民局](https://tia.immigration.gov.np/faq) · [越南电子签证](https://evisa.gov.vn/)
- 三地 GDP 和人口使用世界银行 WDI 2025 年数据。WHR 2026 的 2023–2025 年幸福评分为俄罗斯 5.834、缅甸 4.287。土库曼斯坦缺少同周期评分，与白俄罗斯一样以明确缺值记录，幸福度加权覆盖 79 个有数据的目的地。指标依适用的 CC BY 4.0 条款署名，地图采用 Natural Earth 公共领域数据。[俄罗斯 WDI](https://data.worldbank.org/country/russian-federation) · [土库曼斯坦 WDI](https://data.worldbank.org/country/turkmenistan) · [缅甸 WDI](https://data.worldbank.org/country/myanmar) · [世界银行条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 复查确认乌克兰民航空域未恢复商业航班入境，继续保留其护照签发地。马来西亚移民局公布的签证和电子签证资格名单仍未查到明确再发布许可，暂缓加入旅行目的地。[EASA 航空通告](https://www.easa.europa.eu/en/domains/air-operations/czibs/czib-2022-01r14) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚电子签证范围](https://malaysiavisa.imi.gov.my/assets/faq/nationalities-allowed.html) · [马来西亚开放目录](https://data.gov.my/data-catalogue/datasets)

### 阿富汗目的地与也门护照

以 2027-01-01 为有效日期，新增 177 条跨境入境关系。快照覆盖 **96 个普通护照签发地、82 个旅行目的地、7,792 条入境关系**，其中三条标记为待核实。

- 阿富汗商业航班入境采用行前旅游签证，外交部公布的标准停留期为一个月。阿富汗裔旅客的特别条款单独适用。以色列普通护照的旅游签证受理资格未获得明确官方确认，标记为待核实。签证要求按公开事实独立整理，依据阿富汗版权法第 5–6 条及《伯尔尼公约》第 2 条第 8 款，条目附主管部门来源。[阿富汗外交部旅游签证](https://mfa.gov.af/en/page/38999) · [领事办理流程](https://embassy.mfa.gov.af/en/visa/) · [喀布尔机场商业航班](https://www.kia.gov.af/en/flights) · [阿富汗版权法](https://www.wipo.int/wipolex/en/legislation/details/10197)
- 新增也门普通护照，覆盖 82 个旅行目的地。赴格鲁吉亚可申请电子签证，赴尼泊尔可在机场办理旅游落地签，赴香港须事先取得签证，赴美国旅游受总统公告第 10998 号限制。柬埔寨和老挝的也门普通护照机场旅游路径标记为待核实。[也门护照签发](https://www.mofa-ye.org/Pages/35107/) · [格鲁吉亚电子签证](https://www.evisa.gov.ge/geovisa/countries/index.html) · [尼泊尔机场移民局](https://tia.immigration.gov.np/faq) · [香港入境事务处](https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html) · [美国国务院](https://travel.state.gov/en/newsroom/visas/2026/suspension-of-visa-issuance-to-foreign-nationals-to-protect-the-security-of-the-united-states.html)
- 叙利亚外交部在 2026-11-13 取消了对美国及英国旅客临时增设的预审批，并确认其他旅客继续适用原程序。仍缺足以区分普通护照落地签、事前签证及其他例外的完整现行官方依据，暂缓加入目的地。也门外交部链接的签证门户要求当地接待担保和主管机关批准，驻布鲁塞尔使馆仍暂停一般入境签证，暂缓加入目的地。对两地仅记录来源与核验结论。[叙利亚官方公告](https://sana.sy/en/politics/2358517/) · [叙利亚航空资料汇编](https://eaip.gaca.gov.sy/data/ais/v1/releases/SY-AIP-20261028T002236Z-cdec0a9a92c4/full-aip-repaired-20261028.pdf#page=18) · [也门外交部电子签证公告](https://www.mofa-ye.org/Pages/32929/) · [也门电子签证](https://yemenevisa.org/visas) · [也门驻布鲁塞尔使馆](https://yemen-embassy.be/en/?page_id=18)
- 世界银行 WDI 2025 年阿富汗人口为 43,844,111，叙利亚为 25,731,836，也门为 41,773,878，三地同年 GDP 均无公布值。WHR 2026 图 2.1 的 2023–2025 年评分为阿富汗 1.446、也门 3.532，叙利亚缺同周期评分。发布的目的地阿富汗以 `AFG:gdp` 登记来源和缺失原因，GDP 加权分母使用 81 个有值的目的地。人口和幸福度分别覆盖 82 和 80 个。指标依据适用的 CC BY 4.0 条款署名，地图使用 Natural Earth 公共领域数据。[世界银行 GDP](https://api.worldbank.org/v2/country/AFG;SYR;YEM/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2) · [世界银行人口](https://api.worldbank.org/v2/country/AFG;SYR;YEM/indicator/SP.POP.TOTL?date=2025&format=json&source=2) · [WDI 条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 乌克兰仍无普通商业航班入境。EASA 将相关空域通告有效期延至 2027-01-31，通告引用乌方民航飞行禁令。马来西亚移民局的签证和电子签证资格名单仍未找到明确再发布许可，两地均暂缓加入目的地。[EASA 空域通告](https://www.easa.europa.eu/en/domains/air-operations/czibs/czib-2022-01r14) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚版权声明](https://www.malaysia.gov.my/en/policy/copyright-notice) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 东帝汶、澳门特别行政区与阿富汗护照

以 2027-01-02 为有效日期，新增 273 条跨境入境关系。快照覆盖 **97 个普通护照签发地、84 个旅行目的地、8,065 条入境关系**。

- 东帝汶采用帝力国际机场常规短期旅游口径。移民局公布欧洲免签范围和 90 天累计停留上限，印度尼西亚、马来西亚、新加坡及泰国普通护照可免签 30 天。英国、爱尔兰等普通护照按常规办理 30 天落地签。入境申报单独记录，政策依据《移民和庇护法》和官方公布的免签规则独立整理，依据版权及相关权利法第 14/2022 号核对官方文本再用。[免签名单](https://migracao.gov.tl/wp/visa-exemptions/) · [旅游签证](https://migracao.gov.tl/wp/tourist-visa/) · [入境申报](https://migracao.gov.tl/wp/at-the-border/) · [欧盟短期免签协定](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:22015A0703%2801%29) · [东帝汶官方公报](https://www.mj.gov.tl/jornal/public/docs/2022/serie_1/SERIE_I_NO_51_A.pdf#page=23)
- 澳门特别行政区采用治安警察局公布的免签、事前签证和机场入境许可三种常规路径。中国内地及香港普通护照按相应旅游通行证件条件登记，台湾普通护照的 30 天免签条目标明证件须载有身份编号。政策事实依据第 43/99/M 号法令第 6 条独立整理。[澳门入境规则](https://www.gov.mo/en/services/ps-1474/ps-1474b/) · [事前签证](https://www.fsm.gov.mo/psp/ENG/psp_top5_3m.html) · [台湾护照旅行指引](https://subsite.mofa.gov.tw/News.aspx?n=36a1c2f45acae378&sms=1a6c2faae2bdb1e5) · [澳门版权法规](https://www.dsedt.gov.mo/public/docs/LR/legislation/en/DL43-99-e.pdf#page=4)
- 阿富汗普通护照新增为签发地。赴东帝汶和澳门可按机场落地办理，赴香港和尼泊尔须事先取得签证。印度的阿富汗签证专门渠道仅列特定目的，巴基斯坦旅游或访问申请要求担保，均归为有条件入境。赴伊朗、伊拉克、吉尔吉斯斯坦、柬埔寨和老挝的普通护照旅游路径仍待核实。[阿富汗护照签发](https://mfa.gov.af/en/passport/) · [印度签证渠道](https://indianvisaonline.gov.in/avisa/) · [巴基斯坦签证说明](https://www.mofa.gov.pk/stockholm-visa-services) · [尼泊尔机场移民局](https://tia.immigration.gov.np/faq)
- 两地 GDP 和人口使用世界银行 WDI 2025 年数据，WHR 2026 图 2.1 缺少同周期幸福评分，分别以 `MAC:happiness` 和 `TLS:happiness` 登记来源和原因。GDP、人口、幸福度分别覆盖 83、84、80 个有值的目的地。指标按适用的 CC BY 4.0 条款署名，地图使用 Natural Earth 公共领域数据。[世界银行 GDP](https://api.worldbank.org/v2/country/MAC;TLS/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2) · [世界银行人口](https://api.worldbank.org/v2/country/MAC;TLS/indicator/SP.POP.TOTL?date=2025&format=json&source=2) · [WDI 条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 乌克兰民航空域仍受有效通告限制，复查马来西亚签证名单后仍无明确再发布许可，两地暂缓加入目的地。马来西亚普通护照赴东帝汶的规则来自东帝汶移民局。[EASA 空域通告](https://www.easa.europa.eu/en/domains/air-operations/czibs/czib-2022-01r14) · [马来西亚签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [马来西亚开放数据目录](https://data.gov.my/data-catalogue/datasets)

### 卡塔尔、马尔代夫、不丹和巴勒斯坦护照

以 2027-01-02 为有效日期，新增 375 条跨境入境关系。快照覆盖 **98 个普通护照签发地、87 个旅行目的地、8,440 条入境关系**。

- 卡塔尔按海合会和已核实的双边免签、机场落地签及 Hayya A1 电子签分别归类。查询使用普通护照、无海合会居留和无第三地签证资格条件。卡塔尔旅游局在部分页面将落地签称为免签入境，快照按官方查询器返回的机场发签流程归类。印度等普通护照的落地签须通过 Discover Qatar 预订住宿。政策事实独立整理，官方文件再用依据为卡塔尔第 7/2002 号著作权法第 4 条。[卡塔尔签证查询](https://visitqatar.com/intl-en/plan-your-trip/visas#visa-check) · [Hayya 指引](https://hayya.qa/en/faq) · [卡塔尔著作权法](https://www.almeezan.qa/LawArticles.aspx?LawArticleID=40401&LawID=2637&language=en)
- 马尔代夫采用机场旅游落地签和已生效的双边免签规则。中国内地、哈萨克斯坦、蒙古、印度、俄罗斯和阿塞拜疆的条目附各自依据。以色列普通护照的入境禁令自 2025-04-15 生效，按有条件类别保留禁令说明，该条目不计入免签或落地签。政策事实按《版权及相关权利法》第 6 条独立整理。[马尔代夫移民局](https://www.immigration.gov.mv/visa/tourist-visa) · [入境限制公告](https://www.immigration.gov.mv/press-announcements/7693) · [马尔代夫版权法](https://trade.gov.mv/wp-content/uploads/2023/05/copyrights-related-rights-act-23-2010-en.pdf#page=3)
- 不丹允许游客自行安排行程和申办签证，旅行仍须持证导游陪同，因此归为有条件入境。条目区分常规行前电子签、孟加拉国及马尔代夫普通护照的落地签，以及印度普通护照的旅游入境许可。官方文本和政策事实按不丹《著作权法》第 7 条独立整理。[不丹旅游签证](https://bhutan.travel/visa) · [不丹移民局](https://immi.gov.bt/faq/) · [导游要求](https://bhutan.travel/faqs) · [不丹著作权法](https://www.judiciary.gov.bt/storage/files/1/Copyright-Act-of-Bhutan-2001.pdf#page=7)
- 新增巴勒斯坦普通护照签发地，依据巴勒斯坦政府服务和各目的地主管部门规则。赴卡塔尔可申请 Hayya A1，赴马尔代夫适用机场旅游落地签，赴香港需事先办理签证。伊朗、伊拉克、吉尔吉斯斯坦、柬埔寨、老挝和台湾的普通护照机场旅游路径保留待核实。[巴勒斯坦护照服务](https://eportal.gov.ps/index.php/serviceDetails/2853) · [护照签发说明](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Israel.html) · [香港入境事务处](https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html)
- 三地采用 WDI 2025 年 GDP 和人口。WHR 2026 图 2.1 缺少三地的 2023–2025 年评分，以空值标明出处和缺失原因。GDP、人口和幸福评分分别覆盖 86、87 和 80 个有值的目的地。指标按适用 CC BY 4.0 条款署名，三地采用 Natural Earth 公共领域地图单元。[GDP 数据](https://api.worldbank.org/v2/country/BTN;MDV;QAT/indicator/NY.GDP.MKTP.CD?date=2025&format=json&source=2) · [人口数据](https://api.worldbank.org/v2/country/BTN;MDV;QAT/indicator/SP.POP.TOTL?date=2025&format=json&source=2) · [WDI 条款](https://data.worldbank.org/summary-terms-of-use) · [WHR 数据许可](https://www.worldhappiness.report/data-sharing/) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/)
- 马来西亚移民局签证名单和电子签证资格表仍未查到明确再发布许可。马来西亚开放目录的入境人数数据有 CC BY 4.0 许可，目的地仍暂缓。[移民局签证名单](https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/) · [电子签证资格](https://malaysiavisa.imi.gov.my/assets/faq/nationalities-allowed.html) · [开放入境统计](https://data.gov.my/data-catalogue/arrivals)

## 6. 开发步骤与验收

| 顺序 | 开发任务 | 交付检查 |
| --- | --- | --- |
| 1 | 确定目的地代码、入境状态、JSON 契约和虚构快照。 | 样例覆盖各入境类型、待核实、重复别名、指标缺失和本地入境。 |
| 2 | 实现可复用的筛选、计数、加权、排序、分差和模拟逻辑。 | 以下数值样例可复现。空范围、本地入境、并列、零权重和零分母处理符合规则。 |
| 3 | 实现排行表、搜索、筛选、调权、九种语言和手机端布局。 | 默认英文。切语言、签发地筛选或表头排序时，保留应有状态与名次。目的地筛选触发重算。 |
| 4 | 接入地图、护照对比、免签模拟和版本化分享。 | 三种视图结果一致。模拟可退出并恢复。真实与模拟链接分别可重现。旧版不可用时提示并由用户主动重算。 |
| 5 | 实现数据适配器、校验、快照发布和 GitHub Pages 部署。 | CSV 与模拟 API 导入同一虚构样例得到一致结果。模拟工作流失败后，旧站点仍可用。从项目子路径访问首页和分享链接时，各静态资源均能加载。 |
| 6 | 接入已获许可的真实来源，核验范围并发布。 | 已公开统计范围、指标年份或统计期、快照日期及来源。各语种和移动端走通选护照、调权、比较、模拟、分享和重置流程。 |

### 数值验收样例

**样例 A** 沿用产品草案中的四个目的地，假定两本护照的本地入境单元均在筛选范围之外。

| 目的地 | 幸福评分 | GDP（虚构单位） | 甲护照严格免签 | 乙护照严格免签 |
| --- | ---: | ---: | :---: | :---: |
| A | 3 | 5 | 是 | 否 |
| B | 3 | 5 | 是 | 否 |
| C | 6 | 20 | 是 | 是 |
| D | 8 | 70 | 否 | 是 |

- 默认甲以 **3 比 2** 领先。幸福评分与 GDP 系数各为 `0.5` 时，实际权重为 50%、25%、25%，乙以 **65.00 比 60.00** 反超。分差为数量项 −12.50、幸福评分项 +2.50、GDP 项 +15.00，乙合计 +5.00。
- 模拟甲对 D 严格免签后，甲为 **100.00**。退出模拟后恢复 **60.00**。只筛选 C 时，两本护照并列第一，共同严格免签的集合为 C。
- 移除 D 的幸福评分后，幸福评分覆盖数据量为 **3/4**，严格免签数量仍为甲 3、乙 2。移除全部幸福评分后，该指标禁用，按数量和 GDP 的有效系数重算。

**样例 B** 在 30 个目的地中，甲严格免签 21 个、乙严格免签 20 个，GDP 覆盖率分别为 30% 和 90%。只将 GDP 系数设为 `0.1`，预期甲得 **66.36**、乙得 **68.79**，乙升至第一。

### 运行数据和评分验收

在项目目录运行 `node --test`。虚构测试输入保留在 `sources/example/`，不需要第三方依赖。主样例用于复现四个目的地的排名反转，测试另外构造 30 个目的地的样例和各类边界数据。

`src/snapshot.js` 的 `prepareSnapshot({ manifest, destinations, access, indicators })` 校验快照、版本、数据引用和指标口径。数据文件使用稳定代码连接签发地与目的地。入境记录日期是 `YYYY-MM-DD`，按 `manifest.asOf` 判断生效，失效日当天仍有效。缺失的入境记录视为待核实，缺失的指标可省略记录或将 `value` 设为 `null` 并附原因。

`src/ranking.js` 的 `rankPassports` 接收已校验的快照。`destinationCodes` 和 `destinationRegions` 限定计算范围，`weights` 使用 `happiness`、`gdp` 和 `population`，`extraCategories` 启用额外入境类别，`simulation` 可传入 `{ issuer, destination }`。`viewRanking` 兼顾签发地筛选和表头排序，`rankIndicator` 提供单指标榜，`comparePassports` 使用当前榜单结果生成对比和分差明细。

### 本地查看榜单

在项目目录运行 `python -m http.server 8080 --bind 127.0.0.1`，然后打开 [本地榜单](http://127.0.0.1:8080/)。页面通过 HTTP 读取 `data/latest.json` 指向的当前快照。九种语言可通过页面顶部切换，手机端默认收起筛选与加权设置，让榜单先显示。

可从地图或目的地列表打开入境明细。护照对决可按第二本护照的视角查看指标分差和各目的地贡献，点目的地名可打开地图明细。模拟使用临时入境状态，退出时恢复模拟前的筛选和权重。

分享参数 `v` 和 `r` 分别绑定快照与计算规则版本，其余参数保存页面视图和影响结果的选项。普通分享忽略模拟状态，只有「复制模拟链接」会记录模拟目标。老版本自发布日期起满一个日历月后无法从分享链接打开，月底不足同一日期时取次月最后一天。当前快照始终可用。版本过期、缺失或规则版本不可用时，页面先显示提示，再由用户选择是否按最新数据重算。

### 后续版本

下一版候选包括旅行愿望清单、最佳互补护照和同行地图。猜排名、历史时间滑块和更多统计指标在后续版本评估。历史时间滑块依赖另外规划可长期使用的历史数据。
