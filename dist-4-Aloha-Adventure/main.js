// With JavaScript disabled, navigation, office links and the full story remain available.
const root = document.documentElement;
const nav = document.querySelector('nav');
const menu = document.querySelector('.menu-toggle');
const motion = document.querySelector('.motion');

function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open) nav.querySelector('a').focus();
});

function closeOutside(event) {
    if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
}

document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
    }
});
window.matchMedia('(max-width: 970px)').addEventListener('change', () => setMenu(false));

// Only remember the optional motion preference in this tab.
function setStill(still) {
    root.classList.toggle('still', still);
    motion.setAttribute('aria-pressed', String(still));
}

try {
    setStill(sessionStorage.getItem('aloha-reduce') === 'yes');
} catch {
    // Storage may be disabled on local file URLs.
}
motion.addEventListener('click', () => {
    const still = !root.classList.contains('still');
    setStill(still);
    try {
        sessionStorage.setItem('aloha-reduce', still ? 'yes' : 'no');
    } catch {
        // The choice still applies on this page.
    }
});

// Native dialogs handle Escape, keyboard containment and return focus.
function wireDialog(dialog, selector, show) {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    document.querySelectorAll(selector).forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            dialog.showModal();
            dialog.scrollTop = 0;
            if (show) show(link);
        });
    });
    dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
}

wireDialog(document.querySelector('#call'), '[data-call]');
const reader = document.querySelector('#reader');

if (reader) {
    const chapters = [...reader.querySelectorAll('.chapter')];
    const jumps = [...reader.querySelectorAll('.progress button')];
    const previous = reader.querySelector('.previous');
    const forward = reader.querySelector('.forward');
    let current = 0;

    function selectStop(index) {
        current = index;
        chapters.forEach((chapter, n) => {
            chapter.hidden = n !== index;
            if (index === n) jumps[n].setAttribute('aria-current', 'step');
            else jumps[n].removeAttribute('aria-current');
        });
        previous.disabled = index === 0;
        forward.querySelector('span').textContent = index === chapters.length - 1 ? 'Finish' : 'Next stop';
        const heading = chapters[index].querySelector('h3');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        reader.scrollTop = 0;
    }

    wireDialog(reader, '[data-story]', link => selectStop(Number(link.dataset.story) - 1));
    jumps.forEach((button, index) => button.addEventListener('click', () => selectStop(index)));
    previous.addEventListener('click', () => selectStop(current - 1));
    forward.addEventListener('click', () => {
        if (current === chapters.length - 1) reader.close();
        else selectStop(current + 1);
    });

    chapters.forEach(chapter => {
        const action = chapter.querySelector('.try');
        action.addEventListener('click', () => {
            if (action.getAttribute('aria-disabled') === 'true') return;
            action.setAttribute('aria-disabled', 'true');
            chapter.querySelector('.response').textContent = action.dataset.response;
            chapter.classList.add('celebrate');

            // A check on the beach marks a tried activity until the page reloads.
            const marker = document.querySelector('.stop[data-story="' + chapter.dataset.stop + '"]');
            if (marker && !marker.classList.contains('explored')) {
                marker.classList.add('explored');
                marker.setAttribute('aria-label', marker.getAttribute('aria-label') + ', completed');
            }
        });
    });
    reader.addEventListener('close', () => {
        chapters.forEach(chapter => {
            chapter.classList.remove('celebrate');
            chapter.querySelector('.try').removeAttribute('aria-disabled');
            chapter.querySelector('.response').textContent = '';
        });
    });
}
root.classList.add('js');
