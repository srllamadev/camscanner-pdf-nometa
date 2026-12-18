# PDF Scanner

扫描并导出不含文档或图片嵌入元数据的 PDF。PDF Scanner 在您的设备上处理页面，并将它们合并为一个 PDF 下载。

**文档语言**

[English](../README.md) · [Español](README.es.md) · [Русский](README.ru.md) · [简体中文](README.zh-Hans.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt-BR.md)

## 适用场景

- 将收据、笔记、表格或纸质文档的照片合并为多页 PDF。
- 创建 PDF 时移除照片中嵌入的相机信息和 GPS 坐标等元数据。
- 下载前可裁剪、旋转、调整顺序或删除页面。应用在本地运行，无需账号或文档数据库。

## 快速开始

安装 [Node.js](https://nodejs.org/) 22.14 或更高版本，其中包含 npm。克隆仓库还需要 Git。

```sh
git clone https://github.com/srllamadev/camscanner-pdf-nometa.git
cd camscanner-pdf-nometa
npm ci
npm run dev
```

在 Windows 上，克隆或解压仓库后，双击 **Start-Scanner.bat**。首次运行时它会安装依赖并在浏览器中打开扫描器。使用应用时请保持窗口打开。按 `Ctrl+C` 停止服务器。

在浏览器中打开 Vite 显示的本地地址。实时相机需要在同一设备上使用 `localhost`，或通过 HTTPS 提供应用。也可以直接导入图片。

## 使用扫描器

1. 打开应用。需要时可在顶部选择语言。
2. 选择 **打开摄像头** 拍摄页面，或选择 **导入图片** 添加 JPG、PNG 或 WebP 文件。
3. 拖动四个角进行裁剪，必要时旋转，然后选择 **添加此页**。
4. 在 **页面** 面板中编辑、排序或删除页面。完成后选择 **下载 PDF**。

### 界面截图

**1. 从扫描区开始**

![从扫描区开始](../assets/img/1_Panel.png)

**2. 选择要导入的图片**

![选择要导入的图片](../assets/img/2-Import-Image.png)

**3. 调整裁剪并添加页面**

![调整裁剪并添加页面](../assets/img/3-Add-Page.png)

**4. 检查页面并下载 PDF**

![检查页面并下载 PDF](../assets/img/4-export.png)

## 隐私与限制

图片在浏览器中解码、裁剪并重新编码。应用移除 JPEG 的可选元数据块，创建新 PDF 时关闭自动文档元数据。应用不会上传文档或保存文档历史。下载开始后会清空会话。

每次会话最多 12 页，每张导入图片最大 24 MiB，处理后的页面图片合计最大 32 MiB。可见文字和标记仍保留在像素中。浏览器决定保存位置，也可能使用内部临时存储。

## 构建与验证

```sh
npm test
npm run build
npm run preview
```

测试检查 JPEG 元数据移除和生成的 PDF 结构。部署时可通过静态 HTTPS 托管服务提供 `dist/`。

## 项目结构

- `assets/img/` — 文档截图.
- `docs/` — 各语言 README.
- `src/main.ts` — 相机、编辑器和会话.
- `src/scan-image.ts` — 图片解码、裁剪与编码.
- `src/jpeg.ts` — JPEG 元数据过滤.
- `src/pdf.ts` — PDF 生成.
- `src/i18n.ts` — 界面文本和语言选择.
- `src/locales/` — 其他翻译.
- `tests/` — 元数据测试.
- `AGENTS.md` — 编码代理指南.
