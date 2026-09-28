#!/bin/zsh
# 天竺鼠小百科部署：先 rsync 到 dist/ 排除不該上線的檔案，再上傳 dist/。
# 排除：DEVLOG.md、scroll/（長卷原始素材 75M，站上只用 img/scroll_banner.webp）、__pycache__、.wrangler、.git、dist 自己
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir dist
rsync -a --exclude 'DEVLOG.md' --exclude 'scroll/' --exclude '__pycache__/' --exclude '.wrangler/' --exclude '.git/' --exclude 'dist/' --exclude 'deploy.sh' --exclude '.gitignore' ./ dist/
echo "dist 內容："; ls dist
npx wrangler pages deploy dist --project-name guinea-pig --branch main --commit-dirty=true
