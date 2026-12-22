// Responsive navigation. All content and links work without JavaScript on desktop.
const toggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('.main-nav');

function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navigation.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
}

if (toggle && navigation) {
    toggle.addEventListener('click', () => {
        setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    navigation.addEventListener('click', (event) => {
        if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            toggle.focus();
        }
    });
    document.addEventListener('focusin', (event) => {
        if (navigation.classList.contains('is-open') && !event.target.closest('.site-header')) setMenu(false);
    });
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.site-header')) setMenu(false);
    });
    window.matchMedia('(min-width: 981px)').addEventListener('change', (event) => {
        if (event.matches) setMenu(false);
    });
}
