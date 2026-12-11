# Using Your Wallpaper Board with Octos

## Quick Start

Your wallpaper board is ready to use with Octos! Simply:

1. **Install Octos**
   - Download from [Microsoft Store](https://apps.microsoft.com/detail/9NC4C8N74G02)
   - Or download [OctosSetup.exe](https://github.com/underpig1/octos/releases/latest/download/OctosSetup.exe)

2. **Build your project**
   ```bash
   npm run build
   npm run package-octos
   ```

3. **Install the wallpaper**
   - Launch Octos app
   - Click **"Add mod from .zip file"**
   - Select: `wallpaper-board-dashboard.zip`
   - The wallpaper will be installed and appear in the list
   - Click to select it, then click **"Set as Wallpaper"**

## Development Workflow

### Option A: Dev Server (Best for Live Editing)

```bash
npm run dev
```

Then in Octos, open `http://localhost:3000` as the wallpaper URL.

### Option B: Production Build (Best for Desktop)

```bash
npm run build
```

Then point Octos to `C:\WEBS\JS Wallpaper Board\dist\index.html`

Changes take effect after rebuild.

## Project Structure for Octos

```
JS Wallpaper Board/
├── dist/                    # Built output for Octos to use
│   ├── index.html          # Main wallpaper entry point
│   ├── _astro/             # CSS & assets
│   └── app.js              # Interactive features
├── src/                     # Source code
├── manifest.json           # Octos metadata
├── config.json            # Octos settings
└── package.json
```

## Customizing for Octos

### Add Custom Settings

Edit `manifest.json` to add wallpaper customization options:

```json
{
  "settings": [
    {
      "id": "refreshRate",
      "label": "Refresh Rate (ms)",
      "type": "range",
      "min": 500,
      "max": 5000,
      "step": 100,
      "default": 1000
    },
    {
      "id": "showStats",
      "label": "Show Statistics",
      "type": "toggle",
      "default": true
    }
  ]
}
```

Then access in JavaScript:
```javascript
if (window.octos) {
  window.octos.onSettings((settings) => {
    console.log('User settings:', settings);
  });
}
```

### Use Octos API

Add interactive features like audio visualization or media controls:

```javascript
if (window.octos) {
  // Audio visualization
  window.octos.onAudio((spectrum) => {
    console.log('Audio levels:', spectrum);
  });
  
  // System time
  window.octos.onTime((time) => {
    console.log('Current time:', time);
  });
  
  // Media controls
  window.octos.media.onPlaybackChange((state) => {
    console.log('Now playing:', state);
  });
}
```

Learn more: https://underpig1.github.io/octos/guides/api/

## Multi-Monitor Support

Octos handles multi-monitor configuration automatically in the app settings. Your wallpaper will adapt to each monitor's resolution.

## Sharing Your Wallpaper

To package for the Octos community:

```powershell
# Create a zip of dist folder
cd C:\WEBS\JS Wallpaper Board
Compress-Archive -Path dist -DestinationPath wallpaper-board-dashboard.zip
```

Submit to [Octos Community](https://github.com/underpig1/octos-community)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Wallpaper path not found | Make sure to build first: `npm run build` |
| Relative paths broken | All paths must be relative to `dist/index.html` |
| Dev server port blocked | Change Astro port in `astro.config.mjs` |
| Performance issues | Reduce animation complexity or asset size |

## Resources

- **Octos Home**: https://underpig1.github.io/octos/
- **Octos Docs**: https://underpig1.github.io/octos/guides/
- **Octos API**: https://underpig1.github.io/octos/guides/api/
- **Community**: https://github.com/underpig1/octos-community

## Next Steps

1. Build: `npm run build`
2. Install Octos
3. Open `dist/index.html` in Octos
4. Set as wallpaper
5. Enjoy! 🎉
