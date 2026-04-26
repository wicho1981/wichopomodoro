const phrases = ["Cada página que lees hoy es una vida que salvas mañana.", "Recuerda por qué empezaste. Esa pasión te llevará lejos.", "El conocimiento es la herramienta más poderosa en tu maletín.", "La fatiga es temporal, el orgullo de ser un buen médico es para siempre.", "No estudias para un examen, estudias para salvar una vida."];
let currentPhraseIndex = 0;
let phraseIntervalId = null;

const phraseDisplay = document.getElementById('phrase-display');
const visualPanel = document.getElementById('visual-panel');

function changePhrase() {
    phraseDisplay.classList.add('fade-out');
    setTimeout(() => {
        currentPhraseIndex = (currentPhraseIndex + 1) % phrases.length;
        phraseDisplay.textContent = phrases[currentPhraseIndex];
        phraseDisplay.classList.remove('fade-out');
    }, 500);
}

function startPhraseCarousel() {
    clearInterval(phraseIntervalId);
    phraseIntervalId = setInterval(changePhrase, 60000);
}

function initPhrases() {
    if (!phraseDisplay || !visualPanel) return;
    
    phraseDisplay.textContent = phrases[0];
    startPhraseCarousel();

    visualPanel.addEventListener('click', () => {
        changePhrase();
        startPhraseCarousel();
    });
}

export { initPhrases };