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

// The reflected reef and foreground brushes move in opposite directions.
// All wiping happens on a transparent canvas, separate from the reflection.
const glass = document.querySelector('.glass');
if (glass) {
    const canvas = glass.querySelector('.mist');
    const ctx = canvas.getContext('2d');
    const input = glass.querySelector('.touch');
    const tools = glass.querySelector('.tools');
    const tip = glass.querySelector('.tip');
    const clear = glass.querySelector('.reveal');
    const reset = glass.querySelector('.again');
    const bubbles = glass.querySelector('.bubbles');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fog = new Image();
    const small = matchMedia('(max-width: 740px)');
    let width, height, previous, clearFrame;
    let state = 'peek';

    for (let n=0; n<19; n++) {
        const bubble = document.createElement('i');
        bubble.style.left = (9 + n*47 % 88) + '%';
        bubble.style.bottom = (4 + n*19 % 61) + '%';
        bubble.style.setProperty('--size', 9 + n*13%38 + 'px');
        bubble.style.setProperty('--time', 6 + n%7 + 's');
        bubble.style.setProperty('--delay', -(n*7%13) + 's');
        bubbles.append(bubble);
    }

    function wipe(x,y,radius) {
        const brush = ctx.createRadialGradient(x,y,0,x,y,radius);
        brush.addColorStop(0,'rgba(0,0,0,1)');
        brush.addColorStop(.71,'rgba(0,0,0,1)');
        brush.addColorStop(.91,'rgba(0,0,0,.54)');
        brush.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle = brush;
        ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }

    function line(a,b,radius) {
        const steps = Math.max(1, Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/(radius*.22)));
        for (let i=1; i<=steps; i++) {
            const x = a.x+(b.x-a.x)*i/steps;
            const y = a.y+(b.y-a.y)*i/steps;
            wipe(x,y,radius);
        }
    }

    // A first set of wide, imperfect hand swipes gives a glimpse of the turtle.
    function peek() {
        const cx = width*(small.matches ? .565 : .72);
        const cy = height*(small.matches ? .374 : .354);
        const span = Math.min(width*(small.matches ? .87 : .414), height*1.04);
        const radius = Math.min(height*.133,span*.211);
        for (const [a,b,y,slant] of [
            [-.18,.29,-.12,-.032],
            [-.34,.363,-.006,-.029],
            [-.32,.266,.129,-.043]
        ]) {
            const start = {x:cx+span*a, y:cy+height*(y-slant)};
            const end = {x:cx+span*b, y:cy+height*(y+slant)};
            line(start,end,radius);
        }
    }

    function paintFog() {
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(fog,0,0,width,height);
        ctx.globalCompositeOperation = 'destination-out';
    }

    function resize() {
        const w = glass.clientWidth;
        const h = glass.clientHeight;
        if (w===width && h===height) return;
        const old = document.createElement('canvas');
        old.width = canvas.width;
        old.height = canvas.height;
        if (state==='wiping') old.getContext('2d').drawImage(canvas,0,0);
        width = w;
        height = h;
        const scale = Math.min(devicePixelRatio,1.6,2600/w);
        canvas.width = Math.round(w*scale);
        canvas.height = Math.round(h*scale);
        ctx.scale(scale,scale);
        if (state==='wiping') ctx.drawImage(old,0,0,width,height);
        else if (state!=='clear') {
            paintFog();
            if (state==='peek') peek();
        }
        ctx.globalCompositeOperation = 'destination-out';
        previous = null;
    }

    function move(event) {
        if (state==='clear') return;
        const rect = input.getBoundingClientRect();
        const p = {x:event.clientX-rect.left,y:event.clientY-rect.top};
        if (!motion.matches) {
            glass.style.setProperty('--sway', (p.x/width-.5)*-24+'px');
            glass.style.setProperty('--rise', (p.y/height-.5)*-12+'px');
            glass.style.setProperty('--cup', (p.x/width-.5)*12+'px');
        }
        if (p.x < width*.405 && !small.matches) { previous = null; return; }
        const size = Math.max(36,Math.min(78,height*.115));
        line(previous || p,p,size);
        previous = p;
        state = 'wiping';
        glass.classList.add('touched');
    }

    function fogAgain() {
        cancelAnimationFrame(clearFrame);
        state = 'fog';
        previous = null;
        glass.classList.remove('clear','touched');
        clear.querySelector('span').textContent = 'Clear the fog';
        clear.disabled = false;
        tip.textContent = 'Find the turtle!';
        paintFog();
    }

    function clearMirror() {
        state = 'clear';
        glass.classList.add('clear','touched');
        const start = performance.now();
        const finish = now => {
            const fraction = motion.matches ? 1 : Math.min(1,Math.max(0,(now-start)/650));
            if (fraction === 1) {
                ctx.clearRect(0,0,width,height);
                clear.querySelector('span').textContent = 'Fog it up';
                return;
            }
            wipe(width*(small.matches ? .56 : .72),height*.4,1+fraction*Math.hypot(width,height)*1.15);
            clearFrame = requestAnimationFrame(finish);
        };
        clearFrame = requestAnimationFrame(finish);
    }

    fog.onload = () => {
        resize();
        new ResizeObserver(resize).observe(glass);
        tools.hidden = false;
        input.addEventListener('pointerdown', move);
        input.addEventListener('pointermove', move);
        for (const action of ['pointerleave','pointerup','pointercancel']) {
            input.addEventListener(action, () => { previous = null; });
        }
        reset.addEventListener('click',fogAgain);
        clear.addEventListener('click',() => state==='clear' ? fogAgain() : clearMirror());
    };
    fog.src = 'assets/fog.webp';
}
