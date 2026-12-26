// Colour palette popup. Opens from its trigger ([data-palette-toggle] inside the palette root) and closes after a pick, on an outside click or Escape.
// A pick dispatches `color-palette:pick` on the swatch with detail { value, inactive }; an icon pick dispatches `color-palette:icon` with detail { path }; a letter pick dispatches `color-palette:letter` with detail { letter }. The owner listens for them.
// Delete asks for confirmation first, then dispatches a bubbling `color-palette:delete` from the confirm button.
// Binds once per page. Compiled to public/js/components/color-palette/index.client.js by scripts/build-client.mjs.
import { createPopoverGroup } from '../../behaviors/popover';

const root = document.documentElement;
if (root.dataset.colorPaletteBound !== 'true') {
    root.dataset.colorPaletteBound = 'true';

    const resetDeleteConfirm = (palette: HTMLElement): void => {
        const confirm = palette.querySelector<HTMLElement>('[data-palette-delete-confirm]');
        if (confirm) confirm.hidden = true;
    };

    const palettes = createPopoverGroup({
        root: '[data-palette-root]',
        toggle: '[data-palette-toggle]',
        panel: '[data-palette]',
        onClose: resetDeleteConfirm,
    });

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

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
            palettes.closeAll();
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
            palettes.closeAll();
            return;
        }

        const icon = event.target.closest<HTMLButtonElement>('[data-palette-icon]');
        if (icon) {
            icon.dispatchEvent(new CustomEvent('color-palette:icon', {
                bubbles: true,
                detail: { path: icon.dataset.paletteIcon ?? '' },
            }));
            palettes.closeAll();
            return;
        }

        const letter = event.target.closest<HTMLButtonElement>('[data-palette-letter]');
        if (letter) {
            letter.dispatchEvent(new CustomEvent('color-palette:letter', {
                bubbles: true,
                detail: { letter: letter.dataset.paletteLetter ?? '' },
            }));
            palettes.closeAll();
        }
    });
}
