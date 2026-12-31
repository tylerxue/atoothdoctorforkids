// Small-screen navigation
const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');

function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) nav.querySelector('a').focus();
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
    }
});

function closeOutsideMenu(event) {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
}

document.addEventListener('click', closeOutsideMenu);
document.addEventListener('focusin', closeOutsideMenu);
window.matchMedia('(min-width: 981px)').addEventListener('change', () => setMenu(false));

// Use the locations page as a fallback on browsers without dialog support.
const chooser = document.querySelector('#chooser');
if (typeof chooser.showModal === 'function') {
    for (const link of document.querySelectorAll('[data-chooser]')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            chooser.showModal();
        });
    }
    chooser.querySelector('.dismiss').addEventListener('click', () => chooser.close());
    chooser.addEventListener('click', event => {
        if (event.target !== chooser) return;
        const box = chooser.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) chooser.close();
    });
}

// Two offices, with automatic activation on keyboard focus.
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
function selectOffice(active) {
    for (const tab of tabs) {
        const selected = tab === active;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    }
}
if (tabs.length) {
    selectOffice(tabs[0]);
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectOffice(tab));
        tab.addEventListener('keydown', event => {
            const keys = {
                ArrowLeft: (index + tabs.length - 1) % tabs.length,
                ArrowRight: (index + 1) % tabs.length,
                Home: 0,
                End: tabs.length - 1
            };
            if (!Object.hasOwn(keys, event.key)) return;
            event.preventDefault();
            const next = tabs[keys[event.key]];
            selectOffice(next);
            next.focus();
        });
    });
}

// Photographs change only on request. Keep text and controls stationary.
const photographs = document.querySelectorAll('.photos img');
const controls = document.querySelectorAll('.slides button');
controls.forEach((button, index) => {
    button.addEventListener('click', () => {
        controls.forEach((item, n) => {
            item.setAttribute('aria-pressed', String(n === index));
            photographs[n].classList.toggle('selected', n === index);
        });
    });
});
document.documentElement.classList.add('interactive');
