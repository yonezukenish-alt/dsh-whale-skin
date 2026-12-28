# 大肥鱼背景皮肤 · Whale Wallpaper

[English guide](docs/DETAIL.md) · [中文说明](docs/DETAIL.zh.md)

DeepSeek Harness 水彩壁纸主题，支持本地换图、明暗外观与分区对比度保护。

![浅色模式示意](docs/light.webp)

## 安装

适用于 DSH 0.4.x，最低版本为 0.4.0-rc.1。可在支持 GitHub 来源的插件管理器中使用以下安装标识。

```text
github:yonezukenish-alt/dsh-whale-skin
```

桌面版在 **编辑** 右侧点击 **皮肤**，没有菜单栏时从会话顶栏或右上角打开。默认使用沉浸壁纸，另外提供清晰阅读和通透毛玻璃。无需单独安装其他主题。收录后也可在 dsh-market 的主题页搜索。

![深色与设置面板示意](docs/dark.webp)

两张图均使用插件在模拟会话中渲染。设置面板为中文。

## 字体和隐私

界面和正文优先使用 Noto Serif SC，代码优先使用 Cascadia Mono，未安装时使用系统后备字体。插件不下载字体，也不读取会话内容。

本地图片在设备内压缩并存入 IndexedDB。选择网络图片时浏览器会访问图片所在网站，地址保存在 localStorage，请勿使用带有私密令牌的链接。停用后恢复界面并保留偏好。

## 更新说明

0.2.2 将皮肤入口放到桌面菜单栏的编辑菜单右侧，支持方向键导航。

0.2.1 让标题栏和正文共用连续的背景，移除空白会话的深色横带和皮肤按钮的常驻黑底。

0.2.0 增加顶栏入口、分区对比度保护、图片失效回退和键盘操作。旧版用户的壁纸来源与裁切位置会保留，外观参数切换到新的沉浸预设。

## English

Install with the GitHub identifier above. Open **皮肤** next to **Edit**, or in the conversation header on the web. The default preset preserves wallpaper detail and adds extra contrast behind text. See the [English guide](docs/DETAIL.md) for controls, local storage and network behavior.
