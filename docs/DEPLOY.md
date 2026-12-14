# 上传与发布 / Deployment

## 1. 创建仓库
手机浏览器登录 https://github.com/new ，仓库名称建议 `frog-swap`，选择 Public。由于本项目已经包含 README 和 LICENSE，创建空仓库即可。

## 2. 上传文件
解压 ZIP，将 `Frog-Swap` 文件夹内的文件与子目录上传至仓库根目录，保留目录结构（不要把 ZIP 作为唯一文件上传，也不要多套一层 Frog-Swap 文件夹）。网页中选择 Add file > Upload files > Commit changes。若手机不支持选择整个文件夹，可使用电脑浏览器或 Git 命令；隐藏目录 `.github` 需要单独确认已上传。

使用 Git 的方式（仓库地址换成自己的真实地址）：

```sh
git init -b main
git add .
git commit -m "Initial open-source release"
git remote add origin https://github.com/YOUR_USERNAME/frog-swap.git
git push -u origin main
```

## 3. 启用在线试玩
仓库 Settings > Pages > Build and deployment，选择 Deploy from a branch，分支 main，目录 /(root)，保存。成功部署后，以 Pages 页面显示的链接为准。将实际试玩链接添加到 README（部署前不要填写虚假的在线网址）。

## 4. 测试与发布版本
`npm test` 可本地运行测试；GitHub Actions 工作流在推送和 PR 时执行测试。首次发布可在 Releases 页面创建 `v0.1.0`，描述真实完成的功能和测试限制。

## 5. 申请开源扶持
持续维护并收集真实用户反馈。OpenAI 申请表：https://openai.com/zh-Hans-CN/form/codex-for-oss/ 。创建仓库不代表获得资格；不要伪造用户、Star、贡献记录或项目历史。
