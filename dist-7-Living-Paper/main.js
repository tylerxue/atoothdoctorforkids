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

// Each pair of panels shares a hinge. As the fold angle increases,
// their projected widths shrink together about the middle of the book.
const journey = document.querySelector('.journey');
if (journey) {
    const spread = journey.querySelector('.spread');
    const art = journey.querySelector('.paper-art');
    const pictures = [...art.querySelectorAll('img')];
    const chapters = [...journey.querySelectorAll('.chapter')];
    const tabs = [...journey.querySelectorAll('.ribbons button')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const panels = Array.from({length: 8}, (_, index) => {
        const panel = document.createElement('i');
        panel.style.backgroundPosition = (index * 100 / 7) + '% center';
        art.querySelector('.pleats').append(panel);
        return panel;
    });
    let current = 0;
    let requested = 0;
    let frame = 0;
    let distance = 0;
    let lastStep = 0;

    function setPage(index) {
        current = index;
        tabs.forEach((tab, i) => {
            tab.setAttribute('aria-pressed', String(index === i));
            pictures[i].hidden = chapters[i].hidden = index !== i;
        });
        panels.forEach(panel => panel.style.backgroundImage = 'url(' + pictures[index].src + ')');
    }

    function fold(amount) {
        const angle = amount * 88;
        const scale = Math.cos(angle * Math.PI / 180);
        panels.forEach((panel, i) => {
            const side = i % 2 ? -1 : 1;
            panel.style.left = (50 + (i - 4) * 12.5 * scale) + '%';
            panel.style.transform = 'rotateY(' + side * angle + 'deg)';
            panel.style.setProperty('--shadow', amount * (side > 0 ? .37 : .08));
        });
    }

    function turn(index) {
        if (requested === index) return;
        requested = index;
        cancelAnimationFrame(frame);
        if (motion.matches || index === current) {
            setPage(index);
            art.classList.remove('turning');
            return;
        }
        const start = performance.now();
        fold(0);
        art.classList.add('turning');
        function animate(now) {
            const t = Math.min(1, Math.max(0, (now - start) / 750));
            if (t >= .5 && current !== index) setPage(index);
            fold(Math.pow(Math.sin(Math.PI * t), 2));
            if (t < 1) frame = requestAnimationFrame(animate);
            else art.classList.remove('turning');
        }
        frame = requestAnimationFrame(animate);
    }

    // Standard page scrolling, with no wheel events intercepted. The tabs
    // stay usable on short screens and when reduced motion is preferred.
    function onScroll() {
        if (!distance) return;
        const progress = -journey.getBoundingClientRect().top / distance;
        const step = progress < .22 ? 0 : progress < .72 ? 1 : 2;
        if (step !== lastStep) {
            lastStep = step;
            turn(step);
        }
    }
    function layout() {
        const room = innerHeight - spread.offsetHeight;
        journey.querySelector('.book').style.top = Math.min(0, room) + 'px';
        distance = motion.matches || room < -100 ? 0 : Math.round(innerHeight * .94);
        journey.classList.toggle('static', !distance);
        journey.style.setProperty('--travel', distance + 'px');
    }
    tabs.forEach((tab, i) => tab.addEventListener('click', () => turn(i)));
    journey.querySelector('.bookmarks').hidden = false;
    setPage(0);
    layout();
    document.fonts.ready.then(layout);
    addEventListener('resize', layout);
    motion.addEventListener('change', layout);
    addEventListener('scroll', onScroll, {passive:true});
}
