// Navigation stays visible when scripts are unavailable.
const menu = document.querySelector('.menu-button');
const navigation = document.getElementById('navigation');

function setMenu(open) {
    navigation.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menu.addEventListener('click', () => {
    const open = !navigation.classList.contains('open');
    setMenu(open);
    if (open) navigation.querySelector('a').focus();
});

function closeIfOutside(event) {
    if (!navigation.contains(event.target) && !menu.contains(event.target)) {
        setMenu(false);
    }
}

document.addEventListener('click', closeIfOutside);
document.addEventListener('focusin', closeIfOutside);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
        setMenu(false);
        menu.focus();
    }
});
window.matchMedia('(max-width: 965px)').addEventListener('change', () => setMenu(false));

// Every entry point works as a normal locations link without native dialog support.
const desk = document.querySelector('#desk');
const options = {
    book: {
        title: 'Book by phone',
        description: 'Choose your office and call to schedule a visit.'
    },
    urgent: {
        title: 'Tooth pain or injury',
        description: 'Call an office to tell the team what happened and ask what to do next.'
    },
    return: {
        title: 'Returning families',
        description: 'Call the office you visited to schedule, change or cancel an appointment.'
    }
};

if (typeof desk.showModal === 'function') {
    const extra = desk.querySelector('.returning-details');
    document.querySelectorAll('[data-desk]').forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            const mode = link.dataset.desk;
            desk.querySelector('#desk-title').textContent = options[mode].title;
            desk.querySelector('#desk-description').textContent = options[mode].description;
            extra.open = false;
            extra.hidden = mode !== 'return';
            desk.showModal();
            desk.scrollTop = 0;
        });
    });
    desk.querySelector('.dismiss').addEventListener('click', () => desk.close());
    desk.addEventListener('click', event => {
        if (event.target !== desk) return;
        const rect = desk.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) desk.close();
    });
}

// Copy only the selected public office address on explicit request.
for (const button of document.querySelectorAll('.copy-address')) {
    button.hidden = false;
    const status = button.nextElementSibling;
    let clearMessage;
    button.addEventListener('click', async () => {
        clearTimeout(clearMessage);
        try {
            await navigator.clipboard.writeText(button.dataset.address);
            status.textContent = 'Address copied';
        } catch {
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(button.closest('.office').querySelector('address'));
            selection.removeAllRanges();
            selection.addRange(range);
            status.textContent = 'Address selected. Use your device’s Copy command.';
        }
        clearMessage = setTimeout(() => { status.textContent = ''; }, 4000);
    });
}

document.documentElement.classList.add('js');

// A native range supports dragging, screen readers, and keyboard controls.
const chooser = document.querySelector('.worlds');
const slider = chooser.querySelector('input');
const views = chooser.querySelectorAll('button');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;

function showWorld(value) {
    const kids = value >= 50;
    const root = document.documentElement;
    root.classList.toggle('kids', kids);
    root.style.setProperty('--look', value / 100);
    slider.value = value;
    slider.setAttribute('aria-valuetext', (kids ? 'Kid' : 'Parent') + ' view, ' + value + '% illustrated');
    views.forEach(button => {
        button.setAttribute('aria-pressed', String((button.dataset.level === '100') === kids));
    });
}

function rememberWorld() {
    try { sessionStorage.setItem('two-worlds', slider.value); } catch {}
}

function transitionTo(target) {
    cancelAnimationFrame(frame);
    const start = Number(slider.value);
    const time = performance.now();
    function advance(now) {
        const step = reduceMotion.matches ? 1 : Math.min(1, Math.max(0, (now - time) / 540));
        const blend = step * step * (3 - 2 * step);
        showWorld(Math.round(start + (target - start) * blend));
        if (step < 1) frame = requestAnimationFrame(advance);
        else rememberWorld();
    }
    frame = requestAnimationFrame(advance);
}

views.forEach(button => button.addEventListener('click', () => transitionTo(Number(button.dataset.level))));
slider.addEventListener('input', () => {
    cancelAnimationFrame(frame);
    showWorld(Number(slider.value));
    rememberWorld();
});
function restoreWorld() {
    let value = 0;
    try { value = Number(sessionStorage.getItem('two-worlds')); } catch {}
    showWorld(Number.isFinite(value) ? Math.max(0, Math.min(value, 100)) : 0);
}
restoreWorld();
chooser.hidden = false;
window.addEventListener('pageshow', restoreWorld);
