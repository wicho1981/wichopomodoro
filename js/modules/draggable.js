function makeDraggable(windowEl, titleBarEl) {
    let isDragging = false,
        offsetX, offsetY;

    titleBarEl.addEventListener('mousedown', (e) => {
        isDragging = true;
        offsetX = e.clientX - windowEl.offsetLeft;
        offsetY = e.clientY - windowEl.offsetTop;
        titleBarEl.classList.add('grabbing');
        document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            windowEl.style.left = `${e.clientX - offsetX}px`;
            windowEl.style.top = `${e.clientY - offsetY}px`;
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        titleBarEl.classList.remove('grabbing');
        document.body.style.userSelect = '';
    });
}

export { makeDraggable };