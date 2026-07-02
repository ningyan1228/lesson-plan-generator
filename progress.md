# 已完成什么

- 已检查项目根目录：原目录不是已有 GitHub Pages 项目，没有旧的 Deno、Netlify、`.netlify/functions`、`/api/`、`NEXT_PUBLIC_*`、`VITE_*` 等代理或前端配置。
- 已读取并分析 `教学设计.docx`：学校模板为表格结构，包含课题、课型和课时、时间、学情分析、课标要求、教学目标、教学重难点、教学手段、学科策略和学法指导、教学过程、板书设计、分层作业、课后自评和反思等栏目。
- 已读取并分析 `0703- -平均数、众数和中位数-1教案.docx`：本次内容生成严格参考该文件，包含课题、年级、教学目标及重难点、教学环节、主要教学活动、设置意图、总结、作业等内容。
- 已明确生成规则：内容严格参照 `0703- -平均数、众数和中位数-1教案.docx`；模板格式保持 `教学设计.docx`；每个教学环节都要生成；学情分析要生成；教学目标生成两条；课标要求生成一条；每条都要精简。
- 已创建 GitHub Pages 静态前端：`index.html`、`assets/styles.css`、`assets/app.js`。
- 已创建腾讯云服务器代理：`server/lesson-plan-proxy/server.js`、`package.json`、`Dockerfile`、`docker-compose.yml`、`.env.example`。
- 已创建部署说明：`README.md`。
- 已创建忽略规则：`.gitignore`，避免提交 `.env`、日志和依赖目录。

# 当前卡在哪里

- 根目录没有发现 `义务教育数学课程标准（2022年版）` 文件，课标要求目前只能由网站上传后提取，或临时使用内置简短表述。
- 服务器代理还没有部署到腾讯云，`.env` 中还需要填写真实 `MODEL_API_KEY`、`MODEL_NAME`、`LETSENCRYPT_EMAIL`。
- DNS 还没有添加 `lesson-plan-api.gjsx.uno -> 43.128.149.75`，因此 HTTPS 代理地址暂时不能实际访问。
- GitHub 仓库还没有创建，建议仓库名为 `lesson-plan-generator`。

# 下一步要做什么

- 新建 GitHub 仓库 `lesson-plan-generator`，上传 `index.html`、`assets/`、`README.md`、`progress.md`。
- 在 GitHub 仓库 Settings -> Pages 中启用 GitHub Pages，目录选择 main 分支根目录。
- 通过 VSCode 把 `server/lesson-plan-proxy` 上传到服务器 `~/projects/lesson-plan-proxy`。
- 在服务器执行 `cp .env.example .env`，填写模型密钥、模型名和邮箱。
- 在域名解析添加 A 记录：`lesson-plan-api.gjsx.uno` 指向 `43.128.149.75`。
- 在服务器执行 `docker compose up -d --build`，再用 `curl -i https://lesson-plan-api.gjsx.uno/health` 检测。
- 把 `义务教育数学课程标准（2022年版）` 文件放到本地，使用网站上传它来生成真实课标要求。