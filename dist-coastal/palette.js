// Use ?theme=coastal for the alternative color study.
// This standalone export already sets the coastal palette on every page.
if (new URLSearchParams(window.location.search).get('theme') === 'coastal') {
    document.documentElement.dataset.theme = 'coastal';

    document.addEventListener('DOMContentLoaded', () => {
        for (const link of document.querySelectorAll('a[href]')) {
            const href = link.getAttribute('href');
            if (href.startsWith('#') || !href.includes('.html')) continue;

            const target = new URL(href, document.baseURI);
            if (target.origin !== location.origin) continue;

            target.searchParams.set('theme', 'coastal');
            link.href = target.href;
        }
    });
}
