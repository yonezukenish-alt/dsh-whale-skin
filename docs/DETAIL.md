# Whale Wallpaper

A watercolor background for DeepSeek Harness. The header and conversation share a continuous background with extra shading near the sidebar. The composer has its own tint. Both follow the light or dark appearance.

![Immersive wallpaper in the DSH desktop app in dark mode](preview.webp)

Open **皮肤** next to **Edit** on desktop. When the menu is unavailable or too narrow, use the conversation header or the top right. Press Escape or click outside to close. The controls are in Chinese.

- **沉浸壁纸** keeps the illustration visible with contrast protection on by default.
- **清晰阅读** adds more coverage for long reads or busy photos.
- **通透毛玻璃** softens the image. Adjust opacity, blur, saturation and card tint independently.

![Desktop settings panel with the immersive preset, middle-right focal point and contrast protection selected](settings.webp)

To match the screenshot, select **铺满** (cover) and the rightmost square in the middle row. Keep **文字与输入框对比度保护** on for extra contrast.

Account and workspace details have been removed from both screenshots. The character in the bottom right comes from a separate plugin.

## Images and fonts

Choose the built-in illustration, a local file or an HTTP(S) image URL. Select a focal point and cover, contain or stretch. If a saved image cannot load, the built-in illustration appears temporarily.

The UI prefers Noto Serif SC and code prefers Cascadia Mono. The plugin uses installed fonts and system fallbacks. It does not download fonts. Equations, terminal views and embedded editors may use their own fonts.

## Privacy and removal

Preferences and image URLs are stored in localStorage. Local images are resized on device to a maximum edge of 2560 pixels and stored in IndexedDB. They are not uploaded. Remote images contact their host. Use trusted links without private tokens.

Reset restores the illustration without deleting your original file or clearing browser storage. Disabling the plugin removes the styles and retains preferences. Enable one wallpaper plugin at a time.
