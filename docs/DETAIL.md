# Glasslight

Set a photo, an image URL or the built-in watercolor whale as your DSH wallpaper. The wallpaper extends from the title bar across the sidebar and conversation, follows DSH light and dark modes, and uses a single uniform tint with no directional gradients. The panel is split into three pages, **Wallpaper / Surfaces / Reading**: pick wallpaper and overall tone on Wallpaper, tune the composer and sidebar on Surfaces, and adjust typography and text contrast on Reading. Adjust composer opacity or keep the contrast guard on for clearer text, or switch to **清晰阅读 · Reading** for higher contrast.

![Light chat preview](preview.webp)

## Wide-screen composer

The greeting and composer are centered in the chat area. With the built-in wallpaper, Fill and the default middle-right focus, the composer expands to 1000 px on wide screens. Turn off **Widen composer on wide screens** under **Wallpaper → Fit & focus** to use the standard DSH width. Narrow windows, custom wallpapers and active conversations retain their usual layout.

![Dark chat preview](night.webp)

These previews use a sample interface. Menus and layout vary by DSH version and installed plugins.

## Follow the DSH theme

Chat, Plugins, Tasks and Settings share the same wallpaper by default. Global pages add a translucent layer based on the current theme and the card settings under **Reading**. With the default wide-screen illustration layout, the Plugins hint sits lower to leave room for the artwork.

To keep wallpaper in chat only, turn off **Show wallpaper on other pages** under **Wallpaper → Fit & focus**. Menus, dialogs and some third-party panels retain their own backgrounds.

Select **Theme** next to the veil, composer or sidebar tint to follow the active palette independently. **Custom** switches just that surface to a saved color. Existing non-default colors survive upgrades. Tinted presets change the corresponding switches.

In the Chinese interface, each new session opens with a greeting and a small sunrise, sun or moon based on local time. Other languages keep the original headline.

## Three-page settings panel

Open **皮肤** next to **Edit** on desktop (styled to match the native menu items). If the menu bar is hidden, look in the conversation header or at the top right.

![Three settings pages: Wallpaper, Surfaces and Reading](guide.webp)

- **壁纸 · Wallpaper** picks the built-in illustration, a local upload or an image URL, switches between six presets, and fine-tunes veil opacity, blur, saturation and contrast.
- **质感 · Surfaces** controls the composer's quick styles and fine-grained controls, plus the sidebar's separate tint color and tint density.
- **阅读 · Reading** switches the interface font and controls the text/composer contrast guard, card opacity and card tint density.

## Choose a preset

The **风格预设 · Style presets** section on the Wallpaper page offers six moods:

- **原画通透 · Pure** (default) keeps wallpaper detail under a uniform wash.
- **朦胧蓝调 · Blue mood** pairs a deep blue wash with a blur-free composer.
- **毛玻璃拟态 · Frosted glass** softens busy photos with backdrop blur.
- **暗夜沉浸 · Midnight** uses a deeper navy wash for late-night use.
- **奶油纸感 · Cream paper** gives a warm paper-like tone.
- **清晰阅读 · Reading** raises card and composer opacity for long articles and code.

## Customize the composer

The **聊天输入框 · Composer** group on the Surfaces page works independently of wallpaper settings:

1. Pick one of three quick styles: **清透原色** (clear, blur-free), **柔和薄雾** (soft frosted mist) or **极薄透底** (nearly bare, text guard kept on).
2. Fine-tune tint color, fill opacity, blur (`0` turns frosted glass off completely, with 62% fill opacity by default), rim brightness, the subtle glass rim highlight, corner radius and shadow strength.
3. If light sidebar text is hard to read, use **侧边栏色调 · Sidebar tint** and the **侧边栏衬底 · Sidebar tint** slider in the **左侧边栏 · Sidebar** group on the same page to add a uniform backing (no gradient, no blur).

The composer inherits the theme text color. The contrast guard softens custom tints in light mode and dims the image in dark mode.

## Use your own wallpaper

1. Open [the settings panel](settings.webp) on the **Wallpaper** page and choose **默认插画 · Built-in**, **本地上传 · Upload** or **图片链接 · Image URL**.
2. Choose **铺满 · Fill** to fill the window and use the nine-point grid to keep your subject in view. Choose **完整 · Fit** to show the entire image.
3. Use **壁纸质感（遮罩与色彩） · Wallpaper texture & color** to adjust veil opacity, blur, saturation and contrast; in dark mode the veil color acts as a dark wash.
4. On the **Reading** page, adjust **卡片不透明度 · Card opacity** and **卡片底色浓度 · Card tint density**. For busy backgrounds, keep **文字与输入框对比度保护 · Text and composer contrast guard** on.

Changes save automatically. Press Esc to close the panel or **恢复全部默认 · Reset to defaults** to restore the built-in wallpaper and default settings.

## Scroll performance, fonts and storage

The wallpaper lives on a fixed GPU layer whose blur and filters are computed once per change, not on every scroll frame, and the veil layer has no backdrop filter of its own. Slider drags are coalesced into animation frames, writing only the CSS variables that actually changed without rebuilding the stylesheet.

UI text and prose default to modern Inter + Noto Sans SC (Source Han Sans) with native variable weight 500 and browser synthetic bold disabled; switch to MiSans or Microsoft YaHei in the **界面字体 · Interface font** selector on the Reading page. Code blocks and inline code use a monospace stack (JetBrains Mono, Cascadia Code, falling back to Consolas and ui-monospace). No font files are downloaded.

Local images are compressed and stored on your device. The browser saves remote image URLs and contacts the image host. Avoid URLs containing private tokens. Disabling the plugin restores the original interface and keeps your preferences.
