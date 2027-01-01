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

// The gaps between the pieces draw the tooth. A native button works with
// touch, a mouse, Enter and Space. No scroll, audio or timer is required.
const puzzle = document.querySelector('.puzzle');
if (puzzle) {
    const caption = puzzle.querySelector('.hint span');
    const status = puzzle.nextElementSibling;
    puzzle.disabled = false;
    puzzle.addEventListener('click', () => {
        const visible = puzzle.getAttribute('aria-pressed') !== 'true';
        puzzle.setAttribute('aria-pressed', String(visible));
        caption.textContent = visible ? 'Hide the tooth' : 'Can you spot the tooth?';
        status.textContent = visible
            ? 'The four pieces fit together. A smiling tooth appears in the space between them.'
            : 'The photo, sunshine, flower and pier have moved apart again.';
    });
}
