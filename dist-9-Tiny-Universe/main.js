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

// A relief model for the tooth. Its crown, tapered roots and two raised
// neighborhoods have separate depth profiles. The artwork supplies color.
function toothModel(canvas, image) {
    if (location.protocol === 'file:') return null;
    const gl = canvas.getContext('webgl', {alpha: true, antialias: true});
    if (!gl) return null;
    const program = gl.createProgram();
    function shader(type, source) {
        const part = gl.createShader(type);
        gl.shaderSource(part,source);
        gl.compileShader(part);
        if (!gl.getShaderParameter(part,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part));
        gl.attachShader(program,part);
    }
    shader(gl.VERTEX_SHADER, `
        attribute vec3 point;
        uniform mediump vec2 angle;
        varying mediump vec2 uv;
        varying mediump float depth;
        void main() {
            uv = vec2(point.x, point.y);
            depth = point.z;
            vec3 p = vec3(2.0*point.x-1.0, 1.0-2.0*point.y, point.z);
            float a = angle.x, b = angle.y;
            vec3 rotated = vec3(p.x*cos(a)+p.z*sin(a), p.y, -p.x*sin(a)+p.z*cos(a));
            vec3 view = vec3(rotated.x, rotated.y*cos(b)-rotated.z*sin(b),
                             rotated.y*sin(b)+rotated.z*cos(b));
            gl_Position = vec4(view.xy, -view.z, 1.0 - (view.z-p.z)*0.16);
        }
    `);
    shader(gl.FRAGMENT_SHADER, `
        precision mediump float;
        uniform sampler2D textureMap;
        uniform mediump vec2 angle;
        varying mediump vec2 uv;
        varying mediump float depth;
        void main(){
            vec3 color = texture2D(textureMap, uv).rgb;
            float brightness = max(color.r, color.g);
            float visible = smoothstep(.04, .105, brightness);
            float shine = max(0.0, 1.0-abs(uv.x+uv.y*.3-.46-angle.x*2.8)*9.0);
            color += vec3(.12,.19,.22)*shine*shine*depth;
            gl_FragColor = vec4(color*visible,visible);
        }
    `);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const points = [];
    const indices = [];
    const n = 116;
    for (let row=0; row<=n; row++) {
        for (let col=0; col<=n; col++) {
            const x = col/n, y = row/n;
            const ellipsoid = (u,v,w,h) => Math.sqrt(Math.max(0,1-((x-u)/w)**2-((y-v)/h)**2));
            const crown = ellipsoid(.5,.306,.422,.325);
            const north = ellipsoid(.31,.27,.215,.162);
            const south = ellipsoid(.7,.44,.21,.158);
            const leftRoot = ellipsoid(.33,.603,.16,.39);
            const rightRoot = ellipsoid(.67,.603,.16,.39);
            const z = Math.max(.315*crown,.22*leftRoot,.22*rightRoot) + .072*(north+south);
            points.push(x,y,z);
            if (row<n && col<n) {
                const p = row*(n+1)+col;
                indices.push(p,p+n+1,p+1,p+1,p+n+1,p+n+2);
            }
        }
    }
    function buffer(type,data) {
        gl.bindBuffer(type,gl.createBuffer());
        gl.bufferData(type,data,gl.STATIC_DRAW);
    }
    buffer(gl.ARRAY_BUFFER,new Float32Array(points));
    buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
    const position = gl.getAttribLocation(program,'point');
    const angle = gl.getUniformLocation(program,'angle');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    function render(x,y) {
        const size = Math.min(1280, Math.round(canvas.clientWidth * Math.min(2,devicePixelRatio)));
        if (canvas.width !== size) canvas.width = canvas.height = size;
        gl.viewport(0,0,size,size);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(angle,x,y);
        gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    }
    render(0,0);
    return render;
}

const planet = document.querySelector('.planet');
if (planet) {
    const night = document.querySelector('.night');
    const image = planet.querySelector('img');
    const surface = planet.querySelector('canvas');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pins = [...planet.querySelectorAll('.pinpoint')];
    const stars = document.createElement('div');
    stars.className = 'stars';
    stars.setAttribute('aria-hidden','true');
    for (let i=1; i<=176; i++) {
        const star = document.createElement('i');
        const bright = i%14 === 0;
        const left = (i*71.9 + Math.sin(i)*40 + 50)%100;
        const top = (i*51.1 + Math.cos(i*2)*33 + 50)%100;
        if (bright && ((left<44 && top>12 && top<82) || (innerWidth<741 && top<45))) continue;
        star.style.left = left + '%';
        star.style.top = top + '%';
        star.style.opacity = bright ? .94 : .2 + i%9*.07;
        star.style.setProperty('--size', (bright ? 9+i%11 : 1+i%3*.65) + 'px');
        if (bright) star.className = 'glint';
        stars.append(star);
    }
    night.prepend(stars);
    let draw = (x,y) => {
        image.style.transform = 'rotateY(' + x + 'rad) rotateX(' + y + 'rad)';
    };
    image.decode().then(() => {
        const model = toothModel(surface,image);
        if (!model) return;
        draw = model;
        planet.classList.add('rendered');
        surface.addEventListener('webglcontextlost', () => planet.classList.remove('rendered'));
    }).catch(() => { planet.classList.remove('rendered'); });
    let ax=0, ay=0, nextX=0, nextY=0, animating=false;
    function tilt() {
        ax += (nextX-ax)*.13;
        ay += (nextY-ay)*.13;
        draw(ax,ay);
        animating = Math.abs(nextX-ax)+Math.abs(nextY-ay) > .001;
        if (animating) requestAnimationFrame(tilt);
    }
    function aim(x,y) {
        nextX = x;
        nextY = y;
        if (!animating) tilt();
    }
    const relative = e => {
        const bounds=planet.getBoundingClientRect();
        return [(e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height];
    };
    function destination(x,y) {
        if (Math.hypot(x-.31,y-.26)<.13) return pins[0];
        if (Math.hypot(x-.72,y-.42)<.125) return pins[1];
    }
    planet.addEventListener('pointermove', event => {
        const [x,y] = relative(event);
        planet.style.cursor = destination(x,y) ? 'pointer' : '';
        if (!motion.matches) aim((x-.5)*.28,(y-.5)*.22);
    });
    planet.addEventListener('pointerleave', () => aim(0,0));
    addEventListener('resize', () => draw(0,0));
    let timer;
    planet.addEventListener('click', event => {
        const link = event.target.closest('a') || destination(...relative(event));
        if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        if (motion.matches) { location.assign(link.href); return; }
        const box = planet.getBoundingClientRect();
        const north = link === pins[0];
        const x = north ? .31 : .72;
        const y = north ? .26 : .42;
        planet.style.transformOrigin = (x*100) + '% ' + (y*100) + '%';
        planet.style.setProperty('--dx', (innerWidth/2-box.left-x*box.width) + 'px');
        planet.style.setProperty('--dy', (innerHeight/2-box.top-y*box.height) + 'px');
        night.classList.add('approaching');
        clearTimeout(timer);
        timer = setTimeout(() => location.assign(link.href), 785);
    });
    addEventListener('pageshow', () => night.classList.remove('approaching'));
    addEventListener('pagehide', () => clearTimeout(timer));
}
