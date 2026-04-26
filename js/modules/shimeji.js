// --- CONFIGURACIÓN Y ESTADO ---
const PHYSICS = { GRAVITY: 0.5, WALK_SPEED: 1.2 };

const SPRITES = {
    idle: 'img/shimejis/shime1.png',
    walk: ['img/shimejis/shime2.png', 'img/shimejis/shime1.png', 'img/shimejis/shime3.png', 'img/shimejis/shime1.png'],
    fall: 'img/shimejis/shime4.png',
    land: ['img/shimejis/shime18.png', 'img/shimejis/shime19.png'],
    drag: 'img/shimejis/shime5.png',
    glowing: ['img/shimejis/shime30.png', 'img/shimejis/shime31.png', 'img/shimejis/shime32.png', 'img/shimejis/shime33.png'],
};

const shimeji = {
    container: document.getElementById('shimeji-container'),
    img: document.querySelector('#shimeji-container img'),
    x: 0, y: 0, vx: 0, vy: 0,
    direction: 1, // 1: derecha, -1: izquierda
    isGrounded: false, isDragged: false,
    action: 'falling',
    isActive: false,
    animationFrameId: null,
    inactivityTimer: null,
    animationFrame: 0, frameCounter: 0,
    dragOffsetX: 0, dragOffsetY: 0,
};

// --- BUCLE PRINCIPAL Y FÍSICA ---
function gameLoop() {
    if (!shimeji.isActive) return;

    if (!shimeji.isDragged) {
        shimeji.vy += PHYSICS.GRAVITY;
        shimeji.x += shimeji.vx;
        shimeji.y += shimeji.vy;
    }

    handleCollisions();
    updateSprite();
    shimeji.container.style.left = `${shimeji.x}px`;
    shimeji.container.style.top = `${shimeji.y}px`;

    shimeji.animationFrameId = requestAnimationFrame(gameLoop);
}

function handleCollisions() {
    const floor = window.innerHeight - shimeji.container.clientHeight;
    const rightWall = window.innerWidth - shimeji.container.clientWidth;

    if (shimeji.y > floor) {
        shimeji.y = floor;
        shimeji.vy = 0;
        if (!shimeji.isGrounded) {
            shimeji.isGrounded = true;
            setNextAction('land');
        }
    } else {
        shimeji.isGrounded = false;
        if (!shimeji.isDragged) {
            setNextAction('falling');
        }
    }

    if (shimeji.x < 0) {
        shimeji.x = 0;
        setNextAction('walking', 1);
    } else if (shimeji.x > rightWall) {
        shimeji.x = rightWall;
        setNextAction('walking', -1);
    }
}

// --- GESTIÓN DE ESTADOS Y SPRITES ---
function setNextAction(action, newDirection = null) {
    if (newDirection !== null) {
        shimeji.direction = newDirection;
    }

    shimeji.action = action;
    resetInactivityTimer();

    switch(action) {
        case 'walking':
            shimeji.vx = PHYSICS.WALK_SPEED * shimeji.direction;
            break;
        case 'land':
            shimeji.vx = 0;
            setTimeout(() => {
                if (shimeji.action === 'land') setNextAction('walking');
            }, 500);
            break;
        case 'glowing':
            shimeji.vx = 0;
            setTimeout(() => {
                if (shimeji.action === 'glowing') setNextAction('walking');
            }, 8000);
            break;
        default: // falling, dragged, idle
            shimeji.vx = 0;
            break;
    }
}

function updateSprite() {
    let newSpriteSrc;
    const animate = (spriteArray, frameRate = 10) => {
        shimeji.frameCounter = (shimeji.frameCounter + 1) % frameRate;
        if (shimeji.frameCounter === 0) {
            shimeji.animationFrame = (shimeji.animationFrame + 1) % spriteArray.length;
        }
        return spriteArray[shimeji.animationFrame] || spriteArray[0];
    };

    switch(shimeji.action) {
        case 'walking': newSpriteSrc = animate(SPRITES.walk, 12); break;
        case 'falling': newSpriteSrc = SPRITES.fall; break;
        case 'landing': newSpriteSrc = animate(SPRITES.land); break;
        case 'glowing': newSpriteSrc = animate(SPRITES.glowing, 15); break;
        case 'dragged': newSpriteSrc = SPRITES.drag; break;
        default: newSpriteSrc = SPRITES.idle; break;
    }
    
    if (!shimeji.img.src.includes(newSpriteSrc.split('/').pop())) {
        shimeji.img.src = newSpriteSrc;
    }
    
    shimeji.img.style.transform = `scaleX(${-shimeji.direction})`;
}

// --- INTERACTIVIDAD ---
function onDragStart(e) {
    if (!shimeji.isActive) return;
    e.preventDefault();
    shimeji.isDragged = true;
    shimeji.container.style.cursor = 'grabbing';
    setNextAction('dragged');
    shimeji.dragOffsetX = e.clientX - shimeji.x;
    shimeji.dragOffsetY = e.clientY - shimeji.y;
}
function onDrag(e) {
    if (shimeji.isDragged) {
        shimeji.x = e.clientX - shimeji.dragOffsetX;
        shimeji.y = e.clientY - shimeji.dragOffsetY;
    }
}
function onDragEnd() {
    if (!shimeji.isDragged) return;
    shimeji.isDragged = false;
    shimeji.container.style.cursor = 'grab';

    const screenCenter = window.innerWidth / 2;
    const newDirection = (shimeji.x < screenCenter) ? 1 : -1;
    
    setNextAction('falling', newDirection);
}

function resetInactivityTimer() {
    clearTimeout(shimeji.inactivityTimer);
    shimeji.inactivityTimer = setTimeout(() => {
        if (shimeji.isGrounded && !shimeji.isDragged) {
            setNextAction('glowing');
        }
    }, 60000); // 1 minuto
}

// --- CONTROL PRINCIPAL ---
function resetShimejiState() {
    shimeji.x = 0;
    shimeji.y = 0;
    shimeji.vx = 0;
    shimeji.vy = 0;
    shimeji.isGrounded = false;
    setNextAction('falling', 1);
}

function toggleShimeji() {
    shimeji.isActive = !shimeji.isActive;
    shimeji.container.classList.toggle('hidden');

    if (shimeji.isActive) {
        resetShimejiState();
        cancelAnimationFrame(shimeji.animationFrameId);
        gameLoop();
    } else {
        cancelAnimationFrame(shimeji.animationFrameId);
        clearTimeout(shimeji.inactivityTimer);
    }
}

function initShimeji() {
    const toggleButton = document.getElementById('shimeji-btn');
    if (!shimeji.container || !toggleButton) return;

    toggleButton.addEventListener('click', toggleShimeji);
    
    shimeji.container.addEventListener('mousedown', onDragStart);
    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', onDragEnd);
}

export { initShimeji };