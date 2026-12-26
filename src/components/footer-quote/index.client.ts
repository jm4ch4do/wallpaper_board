// Applies a colour or icon picked from the footer quote's palette: colour sets --tone (icon and text follow it), icon swaps the path.
// Binds once per page. Compiled to public/js/components/footer-quote/index.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.footerQuoteBound === 'true') return;
    root.dataset.footerQuoteBound = 'true';

    document.addEventListener('color-palette:pick', (event) => {
        if (!(event.target instanceof Element)) return;
        const quote = event.target.closest<HTMLElement>('[data-footer-fixed]');
        if (!quote) return;

        const { value } = (event as CustomEvent<{ value: string }>).detail;
        quote.style.setProperty('--tone', value);
    });

    document.addEventListener('color-palette:icon', (event) => {
        if (!(event.target instanceof Element)) return;
        const icon = event.target.closest<HTMLElement>('[data-footer-fixed]')?.querySelector<SVGPathElement>('[data-footer-icon]');
        if (!icon) return;

        const { path } = (event as CustomEvent<{ path: string }>).detail;
        icon.setAttribute('d', path);
    });
})();
