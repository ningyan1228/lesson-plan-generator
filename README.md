# 教师教案生成

建议 GitHub 仓库名：`lesson-plan-generator`。

## 上传到 GitHub Pages 的文件

上传这些文件到 GitHub 仓库根目录：

- `index.html`
- `assets/styles.css`
- `assets/app.js`
- `README.md`
- `progress.md`

不需要上传到 GitHub Pages 的本地资料：

- `教学设计.docx`
- `0703- -平均数、众数和中位数-1教案.docx`
- `0514 -二元一次方程组和它的解-1教案.docx`
- `analyze_docx.py`

服务器代理文件可以放在同一个 GitHub 仓库里备份，也可以只上传到服务器：

- `server/lesson-plan-proxy/server.js`
- `server/lesson-plan-proxy/package.json`
- `server/lesson-plan-proxy/Dockerfile`
- `server/lesson-plan-proxy/docker-compose.yml`
- `server/lesson-plan-proxy/.env.example`

## GitHub Pages

1. 新建仓库：`lesson-plan-generator`。
2. 上传 `index.html`、`assets/`、`README.md`、`progress.md`。
3. 在仓库 Settings -> Pages 中选择 `Deploy from a branch`。
4. Branch 选择 `main`，目录选择 `/root`。
5. 页面地址通常是：`https://ningyan1228.github.io/lesson-plan-generator/`。

## 腾讯云服务器

在 VSCode 连接服务器后，把 `server/lesson-plan-proxy` 上传到：

```bash
~/projects/lesson-plan-proxy
```

进入目录：

```bash
cd ~/projects/lesson-plan-proxy
cp .env.example .env
nano .env
```

填写：

```bash
MODEL_API_KEY=你的模型API密钥
MODEL_API_BASE=https://api.openai.com/v1
MODEL_NAME=你要使用的模型名
LETSENCRYPT_EMAIL=你的邮箱
ALLOWED_ORIGINS=https://ningyan1228.github.io
```

启动：

```bash
cd ~/projects/lesson-plan-proxy
docker compose up -d --build
```

查看状态：

```bash
docker compose ps
docker compose logs -f --tail=100
```

停止：

```bash
docker compose down
```

## DNS

在域名解析里添加：

```text
主机记录：lesson-plan-api
记录类型：A
记录值：43.128.149.75
```

生效后检测：

```bash
curl -i https://lesson-plan-api.gjsx.uno/health
```

## 网站使用

1. 打开 GitHub Pages 页面。
2. 代理地址保持：`https://lesson-plan-api.gjsx.uno`。
3. 上传 `教学设计.docx`。
4. 上传网上教案资源，例如 `0703- -平均数、众数和中位数-1教案.docx`。
5. 上传 `义务教育数学课程标准（2022年版）` 文件；如果暂时没有，系统会先用内置简短课标表述。
6. 点击生成教案。
7. 预览确认后导出 Word。