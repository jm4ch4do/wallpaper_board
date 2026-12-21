// Applies a colour or icon picked from a footer stat's palette: colour sets --tone (icon and label follow it), icon swaps the path.
// Binds once per page. Compiled to public/js/components/footer-stats/index.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.footerStatsBound === 'true') return;
    root.dataset.footerStatsBound = 'true';

    document.addEventListener('color-palette:pick', (event) => {
        if (!(event.target instanceof Element)) return;
        const stat = event.target.closest<HTMLElement>('[data-footer-stat]');
        if (!stat) return;

        const { value } = (event as CustomEvent<{ value: string }>).detail;
        stat.style.setProperty('--tone', value);
    });

    document.addEventListener('color-palette:icon', (event) => {
        if (!(event.target instanceof Element)) return;
        const icon = event.target.closest<HTMLElement>('[data-footer-stat]')?.querySelector<SVGPathElement>('[data-footer-icon]');
        if (!icon) return;

        const { path } = (event as CustomEvent<{ path: string }>).detail;
        icon.setAttribute('d', path);
    });
})();
