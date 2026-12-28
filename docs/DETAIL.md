# Custom Wallpaper & Frosted Glass

Set a photo, an image URL or the built-in watercolor whale as your chat background. The wallpaper extends from the title bar across the sidebar and conversation, follows DSH light and dark modes, and uses a single uniform tint with no directional gradients. Adjust the wallpaper or composer opacity and blur independently, or switch to **清晰阅读 · Reading** for higher contrast.

![Immersive wallpaper in dark mode](preview.webp)

In the Chinese interface, each new session opens with a greeting and a small sunrise, sun or moon based on local time. Other languages keep the original headline.

## Choose a preset

Open **皮肤** next to **Edit** on desktop (styled to match the native menu items). If the menu bar is hidden, look in the conversation header or at the top right.

- **原画通透 · Pure** (default) keeps wallpaper detail under a uniform wash.
- **朦胧蓝调 · Blue mood** pairs a deep blue wash with a blur-free composer.
- **毛玻璃拟态 · Frosted glass** softens busy photos with backdrop blur.
- **暗夜沉浸 · Midnight** uses a deeper navy wash for late-night use.
- **奶油纸感 · Cream paper** gives a warm paper-like tone.
- **清晰阅读 · Reading** raises card and composer opacity for long articles and code.

## Customize the composer

The **聊天输入框 · Composer** section works independently of wallpaper settings:

1. Pick one of three quick styles: **清透原色** (clear, blur-free), **柔和薄雾** (soft frosted mist) or **极薄透底** (nearly bare, text guard kept on).
2. Use the **Sidebar tint** slider to add a uniform navy backing behind sidebar text (no gradient, no blur).
2. Fine-tune tint color, background opacity, blur (`0` turns frosted glass off completely), border brightness, corner radius and shadow strength.

In dark mode composer text is bright off-white with a subtle dark halo; in light mode it uses dark ink, so typed text stays readable at any transparency.

## Use your own wallpaper

1. Choose **本地上传** for a local image or **图片链接** for a URL in [the settings panel](settings.webp).
2. Choose **铺满** to fill the window and use the nine-point grid to keep your subject in view. Choose **完整** to show the entire image.
3. Adjust wash opacity, saturation, contrast and card opacity. For busy backgrounds, keep **文字与输入框对比度保护** on.

Changes save automatically. Press Esc to close the panel or **恢复全部默认** to restore the built-in wallpaper and default settings.

## Scroll performance, fonts and storage

The wallpaper lives on a fixed GPU layer whose blur and filters are computed once per change, not on every scroll frame, and the veil layer has no backdrop filter of its own.

UI text and prose default to modern Inter + Noto Sans SC (Source Han Sans) with native variable weight 500 and browser synthetic bold disabled; switch to MiSans or Microsoft YaHei in the **界面字体** selector. Code blocks and inline code use a monospace stack (JetBrains Mono, Cascadia Code, falling back to Consolas and ui-monospace). No font files are downloaded.

Local images are compressed and stored on your device. The browser saves remote image URLs and contacts the image host. Avoid URLs containing private tokens. Disabling the plugin restores the original interface and keeps your preferences.
