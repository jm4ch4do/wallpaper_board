// Colour palette popup. Opens from its trigger ([data-palette-toggle] inside the palette root) and closes after a pick, on an outside click or Escape.
// A pick dispatches `color-palette:pick` on the swatch with detail { value, inactive }; an icon pick dispatches `color-palette:icon` with detail { path }. The owner listens for them.
// Delete asks for confirmation first, then dispatches a bubbling `color-palette:delete` from the confirm button.
// Binds once per page. Compiled to public/js/components/color-palette/index.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.colorPaletteBound === 'true') return;
    root.dataset.colorPaletteBound = 'true';

    const resetDeleteConfirm = (palette: HTMLElement): void => {
        const confirm = palette.querySelector<HTMLElement>('[data-palette-delete-confirm]');
        if (confirm) confirm.hidden = true;
    };

    const closePalettes = (except: HTMLElement | null = null): void => {
        document.querySelectorAll<HTMLElement>('[data-palette]').forEach((palette) => {
            if (palette !== except) {
                palette.hidden = true;
                resetDeleteConfirm(palette);
            }
        });
        document.querySelectorAll<HTMLElement>('[data-palette-toggle]').forEach((toggle) => {
            toggle.setAttribute('aria-expanded', 'false');
        });
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const toggle = event.target.closest<HTMLButtonElement>('[data-palette-toggle]');
        if (toggle) {
            const palette = toggle.closest('[data-palette-root]')?.querySelector<HTMLElement>('[data-palette]');
            if (!palette) return;
            const willOpen = palette.hidden;
            closePalettes(palette);
            palette.hidden = !willOpen;
            toggle.setAttribute('aria-expanded', String(willOpen));
            return;
        }

        const deleteStart = event.target.closest<HTMLButtonElement>('[data-palette-delete-start]');
        if (deleteStart) {
            const palette = deleteStart.closest<HTMLElement>('[data-palette]');
            if (!palette) return;
            const confirm = palette.querySelector<HTMLElement>('[data-palette-delete-confirm]');
            if (confirm) confirm.hidden = false;
            return;
        }

        const deleteConfirm = event.target.closest<HTMLButtonElement>('[data-palette-delete-confirm]');
        if (deleteConfirm) {
            deleteConfirm.dispatchEvent(new CustomEvent('color-palette:delete', { bubbles: true }));
            closePalettes();
            return;
        }

        const swatch = event.target.closest<HTMLButtonElement>('[data-palette-swatch]');
        if (swatch) {
            const group = swatch.closest<HTMLElement>('[data-palette]');
            group?.querySelectorAll<HTMLElement>('[data-palette-swatch]').forEach((other) => {
                other.setAttribute('aria-pressed', String(other === swatch));
            });
            swatch.dispatchEvent(new CustomEvent('color-palette:pick', {
                bubbles: true,
                detail: {
                    value: swatch.dataset.paletteSwatch ?? '',
                    inactive: swatch.dataset.paletteInactive === 'true',
                },
            }));
            closePalettes();
            return;
        }

        const icon = event.target.closest<HTMLButtonElement>('[data-palette-icon]');
        if (icon) {
            icon.dispatchEvent(new CustomEvent('color-palette:icon', {
                bubbles: true,
                detail: { path: icon.dataset.paletteIcon ?? '' },
            }));
            closePalettes();
            return;
        }

        if (!event.target.closest('[data-palette-root]')) closePalettes();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closePalettes();
    });
})();

