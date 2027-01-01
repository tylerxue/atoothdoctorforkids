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

// Only the fog is painted on canvas. The reflection and the real practice
// mascot stay in the document, with no camera or image upload required.
const glass = document.querySelector('.glass');
if (glass) {
    const canvas = glass.querySelector('.mist');
    const ctx = canvas.getContext('2d');
    const touch = glass.querySelector('.touch');
    const tools = glass.querySelector('.tools');
    const button = glass.querySelector('.reveal');
    const label = button.querySelector('span');
    const status = glass.querySelector('.mirror-status');
    const child = glass.querySelector('.brushing');
    const smile = glass.querySelector('.smile');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const small = matchMedia('(max-width: 740px)');
    const fog = new Image();
    let width, height, previous, frame, timer;
    let state = 'peek';

    // Track distinct areas on a small grid instead of repeatedly sampling
    // the full-resolution mirror or counting duplicate strokes.
    const columns = 56;
    const rows = 32;
    const marks = new Set();
    function measure(x, y, radius) {
        const left = small.matches ? 0 : width * .42;
        const dx = (width-left)/columns;
        const dy = height/rows;
        const start = Math.max(0,Math.floor((x-left-radius)/dx));
        const end = Math.min(columns,Math.ceil((x-left+radius)/dx));
        for (let i=start; i<end; i++) {
            const delta = x-left-(i+.5)*dx;
            const extent = Math.sqrt(Math.max(0,radius*radius-delta*delta));
            const first = Math.max(0,Math.ceil((y-extent)/dy-.5));
            const last = Math.min(rows,Math.ceil((y+extent)/dy-.5));
            for (let j=first; j<last; j++) marks.add(j*columns+i);
        }
    }

    function wipe(x,y,radius) {
        const brush = ctx.createRadialGradient(x,y,0,x,y,radius);
        brush.addColorStop(0,'rgba(0,0,0,1)');
        brush.addColorStop(.72,'rgba(0,0,0,1)');
        brush.addColorStop(.91,'rgba(0,0,0,.50)');
        brush.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle = brush;
        ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }

    function line(a,b,radius,track=false) {
        const steps = Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/(radius*.23)));
        for (let i=1; i<=steps; i++) {
            const x = a.x+(b.x-a.x)*i/steps;
            const y = a.y+(b.y-a.y)*i/steps;
            wipe(x,y,radius);
            if (track) measure(x,y,radius*.93);
        }
    }

    function paintFog() {
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(fog,0,0,width,height);
        ctx.globalCompositeOperation = 'destination-out';
    }

    // Leave the brush behind the mist until the first wipe.
    function peek() {
        const cx = width*(small.matches ? .56 : .70);
        const unit = height;
        for (const [x1,y1,x2,y2,r] of [
            [-.127,.315,.132,.261,.087],
            [-.184,.414,.177,.357,.091]
        ]) {
            line({x:cx+unit*x1,y:unit*y1},{x:cx+unit*x2,y:unit*y2},unit*r);
        }
    }

    function resize() {
        const w = glass.clientWidth;
        const h = glass.clientHeight;
        if (!w || !h || (w===width && h===height)) return;
        const old = document.createElement('canvas');
        if (state==='wiping') {
            old.width = canvas.width;
            old.height = canvas.height;
            old.getContext('2d').drawImage(canvas,0,0);
        }
        width = w;
        height = h;
        const scale = Math.min(devicePixelRatio,1.65,2700/w);
        canvas.width = Math.round(w*scale);
        canvas.height = Math.round(h*scale);
        ctx.scale(scale,scale);
        if (state==='wiping') ctx.drawImage(old,0,0,width,height);
        else if (state==='peek' || state==='fog') {
            paintFog();
            if (state==='peek') peek();
        }
        ctx.globalCompositeOperation = 'destination-out';
        previous = null;
    }

    function finish() {
        state = 'finished';
        glass.classList.add('finished');
        label.textContent = 'Wipe again';
        child.alt = '';
        smile.alt = 'A big smile with sparkling teeth and the Hawaiian tooth mascot';
        status.textContent = 'The child finishes brushing and smiles. The Hawaiian tooth mascot appears.';
    }

    function reveal() {
        state = 'revealing';
        glass.classList.add('clear');
        label.textContent = 'Show smile';
        const start = performance.now();
        const sweep = now => {
            const t = reduced.matches ? 1 : Math.min(1, Math.max(0,(now-start)/780));
            if (t === 1) {
                ctx.clearRect(0,0,width,height);
                timer = setTimeout(finish, reduced.matches ? 850 : 720);
            } else {
                const radius = 1 + t*t*Math.hypot(width,height)*1.18;
                wipe(width*(small.matches ? .56 : .7),height*.48,radius);
                frame = requestAnimationFrame(sweep);
            }
        };
        frame = requestAnimationFrame(sweep);
    }

    function move(event) {
        if (state==='finished' || state==='revealing' || !event.isPrimary) return;
        const rect = touch.getBoundingClientRect();
        const p = {x:event.clientX-rect.left, y:event.clientY-rect.top};
        if (p.x < width*.41 && !small.matches) { previous = null; return; }
        if (!reduced.matches) {
            glass.style.setProperty('--sway',(p.x/width-.5)*-14+'px');
            glass.style.setProperty('--rise',(p.y/height-.5)*-8+'px');
            glass.style.setProperty('--cup',(p.x/width-.5)*10+'px');
        }
        const radius = Math.max(36,Math.min(width*.14,height*.135));
        line(previous || p,p,radius,true);
        previous = p;
        const goal = state==='peek' ? .24 : .34;
        if (state!=='wiping') glass.dataset.goal = goal;
        state = 'wiping';
        if (marks.size > columns*rows*.06) glass.classList.add('touched');
        if (marks.size >= columns*rows*Number(glass.dataset.goal)) reveal();
    }

    function reset() {
        state = 'fog';
        previous = null;
        marks.clear();
        paintFog();
        glass.classList.remove('touched','clear','finished');
        label.textContent = 'Clear the fog';
        status.textContent = 'Fog covers the mirror again. Wipe it or use Clear the fog.';
        child.alt = 'A child brushing her teeth in the mirror';
        smile.alt = '';
    }

    function activate() {
        resize();
        new ResizeObserver(resize).observe(glass);
        glass.classList.add('ready');
        tools.hidden = false;
        touch.addEventListener('pointerdown',move);
        touch.addEventListener('pointermove',move);
        for (const action of ['pointerleave','pointerup','pointercancel']) {
            touch.addEventListener(action,() => { previous = null; });
        }
        button.addEventListener('click',() => {
            if (state==='finished') reset();
            else if (state==='revealing') {
                cancelAnimationFrame(frame);
                clearTimeout(timer);
                ctx.clearRect(0,0,width,height);
                finish();
            } else reveal();
        });
    }

    fog.src = 'assets/fog.webp';
    Promise.all([fog.decode(), child.decode(), smile.decode()]).then(activate).catch(() => {
        // Keep the illustration and navigation usable if an asset fails.
        canvas.hidden = true;
        touch.hidden = true;
        if (!child.naturalWidth && smile.naturalWidth) glass.classList.add('finished');
    });
}
