# Liang Hu

<img src="docs/assets/liang-hu.jpg" alt="Liang Hu" width="120" align="right">

**Software engineer focused on reliability, observability, and AI tooling.**

I build tools that make failures easier to see and diagnose: CI checks that point to the right job, AI tools that report errors accurately, and telemetry that tells operators what actually happened. Columbia University, B.S. in Computer Science (2022) and M.S. in Computer Science (2024).

[LinkedIn](https://www.linkedin.com/in/liang-hu/) |
[Google Scholar](https://scholar.google.com/citations?user=2ddJaI4AAAAJ) |
[ORCID](https://orcid.org/0009-0005-6930-236X)

## Selected open-source work

- **[oss-triage](https://github.com/LarryHu0217/oss-triage)** — I built a read-only CLI that shows what still needs attention on a PR, even when CI is green. It also compares snapshots and links to the exact failed CI job. [Try the offline demo](https://github.com/LarryHu0217/oss-triage#try-it-offline).
- **[FastMCP #4587](https://github.com/PrefectHQ/fastmcp/pull/4587)** — Fixed a case where an upstream tool failure could be reported as success. The client now receives the original error flag and structured result.
- **[Parallel Code #263](https://github.com/johannesjo/parallel-code/pull/263)** — Added local ESLint findings to the agent-assisted review flow so reviewers can inspect specific findings before sending them back to the agent.
- **[FreeBSD 15.2 · tzcode](https://github.com/freebsd/freebsd-src/commit/86f463044f951c456016d40dbb0aeb7095aa8a10)** — Reported an incorrect weekday calculation to the IANA tz mailing list. FreeBSD shipped its fix in [15.2-RELEASE](https://www.freebsd.org/releases/15.2R/announce/).
- **[OpenTelemetry JavaScript #7241](https://github.com/open-telemetry/opentelemetry-js/pull/7241)** — Fixed false mutual-TLS warnings in the OTLP gRPC exporter.
- **[Polars #28420](https://github.com/pola-rs/polars/pull/28420)** — Prevented a crash when slicing a union array skipped every row.

[69 merged PRs across 16 upstream repositories](https://github.com/search?q=is%3Apr+is%3Amerged+is%3Apublic+author%3ALarryHu0217+merged%3A2026-07-01..2026-12-03&type=pullrequests) from July 1 through December 3, 2026.

## Research & publications

[Research homepage: publications, manuscripts, and talks](https://larryhu0217.github.io/LarryHu0217/)

Research records updated October 14, 2026. Published work, accepted papers, and public preprints are listed with explicit status labels. Conference papers can appear before proceedings publication.

### Journal articles

- **[Retrospective Mortgage Delinquency Classification: A Matched Comparison of Direct and Two-Stage Models](https://larryhu0217.github.io/LarryHu0217/publications/mortgage-delinquency-classification/)** — Liang Hu and Yinru Shen. *Machine Learning with Applications*; **Accepted · In production**. Accepted October 12, 2026. DOI and final publication details pending.
- **[Diversified but Crowded: Evidence from 13F Holdings](https://larryhu0217.github.io/LarryHu0217/publications/diversified-but-crowded/)** — Liang Hu and Yinru Shen. *Finance Research Letters*, **113**, 110885 (December 2026); **Published · Version of Record**. First available online October 8, 2026. **[SJR Q1 · 2025](https://www.scimagojr.com/journalsearch.php?q=15519&tip=sid)** · [CiteScore **10.1** / JIF **7.1** · publisher display](https://www.sciencedirect.com/journal/finance-research-letters). [DOI](https://doi.org/10.1016/j.frl.2026.110885). [Publisher](https://www.sciencedirect.com/science/article/abs/pii/S1544612326014133). [Free publisher access (before December 2, 2026)](https://authors.elsevier.com/a/1nxEY5VD4L0Vor). [Author manuscript PDF](https://larryhu0217.github.io/LarryHu0217/publications/diversified-but-crowded/accepted-manuscript.pdf).
- **[AI-Enhanced Financial NLP for Bitcoin Return Variation Prediction: Timestamp-Aware Evidence From Trump’s Tweets](https://larryhu0217.github.io/LarryHu0217/publications/bitcoin-financial-nlp/)** — Liang Hu and Yinru Shen. *IEEE Access*, 14: 88558–88565. 2026; **Published**. **[SJR Q1 · 2025](https://www.scimagojr.com/journalsearch.php?q=21100374601&tip=sid)** · [CiteScore **9.3** / JIF **4.2** · 2025](https://ieeeaccess.ieee.org/about/bibliometrics/). [DOI](https://doi.org/10.1109/ACCESS.2026.3700831).
- **[A predictive analytics approach for forecasting global stock index returns using deep learning techniques](https://larryhu0217.github.io/LarryHu0217/publications/global-stock-index-returns/)** — Liang Hu and Yinru Shen. *Decision Analytics Journal*, 18: 100685. 2026; **Published**. **[SJR Q1 · 2025](https://www.scimagojr.com/journalsearch.php?q=21101098756&tip=sid)**. [DOI](https://doi.org/10.1016/j.dajour.2026.100685). [Earlier preprint (2024)](https://www.researchsquare.com/article/rs-4818027/v1).

SJR quartiles use SCImago subject categories and are distinct from JCR quartiles. Metrics above describe the venues; “publisher display” means the readable publisher listing does not state the metric year. Sources checked October 5, 2026.

### Conference papers

- **[Auditing Search Before Content Verification: A Manifest-Gated Study of YouTube API Availability and Stability](https://larryhu0217.github.io/LarryHu0217/publications/youtube-api-search-audit/)** — Liang Hu. **12th IEEE International Conference on Collaboration and Internet Computing (CIC 2026)**, Application Track; **Accepted · Proceedings pending**. November 4–6, 2026; Milpitas / San Jose, California, USA. **[Joint IEEE conference event: CIC · CogMI · TPS · RISC](https://cic.ieee-cs.org/2026/)**, covering internet collaboration, cognitive AI, trust and privacy, and security of critical systems.
- **[Bridge Alerts for Institutional Portfolio Similarity Networks: An Explainable Monitoring Framework](https://larryhu0217.github.io/LarryHu0217/publications/portfolio-network-bridge-alerts/)** — Liang Hu and Yinru Shen. **38th IEEE International Conference on Tools with Artificial Intelligence (ICTAI 2026)**, Full paper; **Accepted · Proceedings pending**. **[CCF C · 2026](https://www.ccf.org.cn/Academic_Evaluation/AI/)** · **[ICORE B · 2026](https://portal.core.edu.au/conf-ranks/1251/)**. November 2–4, 2026; Boca Raton, Florida, USA.
- **[An Explainable AI Audit of Search Visibility Signals in Shorts-Like Short-Form Videos](https://larryhu0217.github.io/LarryHu0217/publications/short-form-search-visibility/)** — Liang Hu. **IEEE International Conference on Intelligent Systems and Interdisciplinary Applications (ISAIA 2026)**; **Accepted · Proceedings pending**. Conference: October 9–10, 2026; Montclair, New Jersey, USA.
- **[AI Decision Support for Sector-Conditioned Portfolio Similarity Monitoring in Financial Services](https://larryhu0217.github.io/LarryHu0217/publications/sector-conditioned-portfolio-monitoring/)** — Liang Hu. **2nd International Conference on AI and Emerging Technology for Sustainable Future (ICAISF 2026)**; **Accepted · Proceedings pending**. Conference: July 24–25, 2026; Catania, Italy.
- **[Robot learning-enhanced tree-based algorithms for kinodynamic motion planning: A comparative analysis](https://larryhu0217.github.io/LarryHu0217/publications/kinodynamic-motion-planning/)** — Liang Hu. **2nd International Conference on Software Engineering and Machine Learning (CONF-SEML 2024)** · *Applied and Computational Engineering*, 76(1): 65–71. 2024; **Published**. [DOI](https://doi.org/10.54254/2755-2721/76/20240565).

### Preprints

- **[Conducting Mission-Critical Voice Experiments with Automated Speech Recognition and Crowdsourcing](https://larryhu0217.github.io/LarryHu0217/publications/mission-critical-voice/)** — arXiv, 2509.13724. 2025; **Preprint**. [DOI](https://doi.org/10.48550/arXiv.2509.13724). [arXiv](https://arxiv.org/abs/2509.13724).

### Talks & presentations

- **[AI-driven Financial Forecasting: Integrating Financial NLP, Deep Learning, and Timestamp-aware Market Analytics](https://larryhu0217.github.io/LarryHu0217/#talks)** — Liang Hu. World Virtual Conference on Artificial Intelligence, Blockchain & Cybersecurity. Scheduled October 6, 2026, online; 17:20–17:45 CEST / 11:20–11:45 New York. Listed as a presentation, separately from proceedings publications.

New research records can be added through the [publication guide](PUBLICATIONS_GUIDE.md). The FRL paper page and PDF addresses remain stable.

## Open-source highlights

| Project | Merged work | Impact |
| --- | --- | --- |
| [OpenTelemetry](https://github.com/open-telemetry) | [18 JavaScript, Java, and documentation contributions](https://github.com/search?q=is%3Apr+author%3ALarryHu0217+is%3Amerged+org%3Aopen-telemetry&type=pullrequests) | Corrects sampling and flush behavior, adds per-call timeout controls, documents exporter and .NET provider behavior, stabilizes benchmark CI, deprecates the OpenCensus shim API, and marks logger configuration experimental |
| [Parallel Code](https://github.com/johannesjo/parallel-code) | [17 merged improvements](https://github.com/johannesjo/parallel-code/pulls?q=is%3Apr+author%3ALarryHu0217+is%3Amerged) | Improves accessibility, review workflows, task coverage, UI reliability, and migration behavior |
| [FINOS FDC3](https://github.com/finos/FDC3) | [Eight conformance, documentation, and runtime fixes](https://github.com/finos/FDC3/pulls?q=is%3Apr+author%3ALarryHu0217+is%3Amerged) | Improves channel lifecycle behavior, error coverage, discovery reliability, and normal-scenario logging |
| [CAMARA](https://github.com/camaraproject) | [Six API tooling and specification fixes](https://github.com/search?q=is%3Apr+author%3ALarryHu0217+is%3Amerged+org%3Acamaraproject&type=pullrequests) | Strengthens OpenAPI linting, discriminator handling, notification conformance, access-token error guidance, version placeholders, and generated artifact stability |
| [Polars](https://github.com/pola-rs/polars) | [Three merged Python and Rust changes](https://github.com/pola-rs/polars/pulls?q=is%3Apr+author%3ALarryHu0217+is%3Amerged) | Adds expression-name prefix and suffix removal, propagates the `bigidx` feature, and prevents a union-slice panic |
| [Perspective](https://github.com/perspective-dev/perspective) | [Persist datagrid column widths](https://github.com/perspective-dev/perspective/pull/3215) | Preserves plugin-owned column configuration across workspace save and first restore |
| [FastMCP](https://github.com/PrefectHQ/fastmcp) | [Preserve raw `CallToolResult` returns](https://github.com/PrefectHQ/fastmcp/pull/4587) | Protects protocol-level metadata and structured tool-result semantics |
| [Apache Arrow](https://github.com/apache/arrow) | [Modernize Archery version handling](https://github.com/apache/arrow/pull/50669) | Removes reliance on a private `setuptools_scm` API and preserves release tooling compatibility |
| [OpenInference](https://github.com/Arize-ai/openinference) | [Four merged JavaScript and AWS SDK fixes](https://github.com/search?q=is%3Apr+author%3ALarryHu0217+is%3Amerged+repo%3AArize-ai%2Fopeninference&type=pullrequests) | Enforces type-aware lint rules and prevents AWS SDK type-only imports from becoming runtime ESM dependencies |

## Recent merges

- [CAMARA Commonalities #704](https://github.com/camaraproject/Commonalities/pull/704) - corrected the initial public API version placeholder guidance.
- [CAMARA Commonalities #689](https://github.com/camaraproject/Commonalities/pull/689) - clarified missing-identifier error descriptions for access tokens.
- [Perspective #3215](https://github.com/perspective-dev/perspective/pull/3215) - persisted datagrid column widths through workspace save and first restore.
- [OpenTelemetry.io #11404](https://github.com/open-telemetry/opentelemetry.io/pull/11404) - clarified how .NET `ActivitySource` registration connects instrumentation to a provider.
- [OpenTelemetry.io #11403](https://github.com/open-telemetry/opentelemetry.io/pull/11403) - clarified the intended application-lifetime ownership of .NET `TracerProvider` instances.
- [Parallel Code #263](https://github.com/johannesjo/parallel-code/pull/263) - added local ESLint quality findings to the review workflow with actionable error handling and an explicit refresh control.
- [OpenTelemetry JS #6996](https://github.com/open-telemetry/opentelemetry-js/pull/6996) - marked logger configuration experimental and closed the related API-stability issue.
- [OpenTelemetry JS #6997](https://github.com/open-telemetry/opentelemetry-js/pull/6997) - incorporated and extended my `headers_list` exporter work from [#6955](https://github.com/open-telemetry/opentelemetry-js/pull/6955) across all log, metric, and trace exporter paths.
- [OpenTelemetry Java #8674](https://github.com/open-telemetry/opentelemetry-java/pull/8674) - deprecated the OpenCensus shim public API.
- [OpenTelemetry.io #10713](https://github.com/open-telemetry/opentelemetry.io/pull/10713) - documented Java exporter self-monitoring metrics.
- [OpenInference #3463](https://github.com/Arize-ai/openinference/pull/3463) - fixed Bedrock ESM runtime imports.
- [OpenInference #3532](https://github.com/Arize-ai/openinference/pull/3532) - enforced the remaining type-aware JavaScript lint rules.
- [OpenInference #3566](https://github.com/Arize-ai/openinference/pull/3566) - enforced safe type assertions across the JavaScript packages.
- [OpenInference #3561](https://github.com/Arize-ai/openinference/pull/3561) - enforced promise and method lint rules across the JavaScript packages.
- [Parallel Code #257](https://github.com/johannesjo/parallel-code/pull/257) - increased terminal wheel-scroll sensitivity across desktop and remote terminals.
- [Parallel Code #245](https://github.com/johannesjo/parallel-code/pull/245) - added an opt-in terminal screen-reader mode.

## Engineering focus

- OpenTelemetry SDK correctness and telemetry pipelines
- Python and TypeScript backend infrastructure
- API validation, CI reliability, and regression testing
- Financial technology interoperability and data systems

[View all merged pull requests](https://github.com/search?q=is%3Apr+author%3ALarryHu0217+is%3Amerged&type=pullrequests)
