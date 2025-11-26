# JPG/PNG to PDF Converter

一个纯前端实现的图片转 PDF 工具。

## 功能特点

- 🔒 **安全隐私**：所有处理均在浏览器本地完成，无需上传服务器
- 🖼️ **多格式支持**：支持 JPG, PNG, WEBP 等常见格式
- 🖱️ **拖拽排序**：直观的拖拽界面调整图片顺序
- 📱 **实时预览**：上传后即时查看图片效果
- ⚡ **一键生成**：自动适应图片尺寸，像素级无损生成 PDF

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- jsPDF (PDF 生成)
- dnd-kit (拖拽排序)
- GitHub Actions (自动部署)

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建
npm run build
```

## 部署

本项目配置了 GitHub Actions，推送到 GitHub 仓库后会自动部署到 GitHub Pages。
