import { makeDraggable } from './modules/draggable.js';
import { initResizable } from './modules/resizable.js';
import { initMusicPlayer, updatePlaylistForMode } from './modules/music.js';
import { initPhrases } from './modules/phrases.js';
import { initTodoList } from './modules/todolist.js';
import { initShimeji } from './modules/shimeji.js';

document.addEventListener('DOMContentLoaded', () => {
    // --- ESTADO GLOBAL ---
    const AppState = {
        timerId: null, isRunning: false, currentMode: 'pomodoro', pomodoroCount: 0, timeInSeconds: 0,
        TIMES: { pomodoro: 25, shortBreak: 5, longBreak: 15 },
    };

    // --- ELEMENTOS DEL DOM ---
    const UIElements = {
        mainContainer: document.getElementById('pomodoro-main'),
        timeDisplay: document.getElementById('time-display'),
        phaseIndicator: document.getElementById('phase-indicator'),
        startPauseBtn: document.getElementById('start-pause-btn'),
        modeButtons: {
            pomodoro: document.getElementById('btn-mode-pomodoro'),
            shortBreak: document.getElementById('btn-mode-shortBreak'),
            longBreak: document.getElementById('btn-mode-longBreak'),
        },
        optionsBtn: document.getElementById('options-btn'),
        soundBtn: document.getElementById('sound-btn'),
        tasksBtn: document.getElementById('tasks-btn'),
        shimejiBtn: document.getElementById('shimeji-btn'),
        optionsWindow: document.getElementById('options-window'),
        musicPlayer: document.getElementById('music-player'),
        todoListWindow: document.getElementById('todo-list-window'),
    };

    // --- LÓGICA DEL POMODORO ---
    function updateDisplay() {
        const minutes = Math.floor(AppState.timeInSeconds / 60);
        const seconds = AppState.timeInSeconds % 60;
        UIElements.timeDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.title = `${UIElements.timeDisplay.textContent} - Pomodoro`;
        Object.keys(UIElements.modeButtons).forEach(mode => {
            UIElements.modeButtons[mode].classList.toggle('active', mode === AppState.currentMode);
        });
        if (AppState.currentMode === 'pomodoro') {
            UIElements.phaseIndicator.textContent = `Ronda ${AppState.pomodoroCount + 1} de 4`;
        } else {
            UIElements.phaseIndicator.textContent = AppState.currentMode === 'shortBreak' ? 'Descanso Corto' : 'Descanso Largo';
        }
    }
    function switchMode(newMode, isManual = false) {
        clearInterval(AppState.timerId);
        AppState.isRunning = false;
        UIElements.startPauseBtn.textContent = 'EMPEZAR';
        AppState.currentMode = newMode;
        if (isManual) AppState.pomodoroCount = 0;
        AppState.timeInSeconds = AppState.TIMES[AppState.currentMode] * 60;
        updateDisplay();
        if (typeof updatePlaylistForMode === 'function') {
            updatePlaylistForMode(AppState.currentMode);
        }
    }
    function determineNextMode() {
        if (AppState.currentMode === 'pomodoro') {
            AppState.pomodoroCount++;
            return AppState.pomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        }
        return 'pomodoro';
    }
    function tick() {
        AppState.timeInSeconds--;
        if (AppState.timeInSeconds < 0) {
            const endSound = new Tone.Synth().toDestination();
            endSound.triggerAttackRelease("C5", "0.5");
            const nextMode = determineNextMode();
            switchMode(nextMode);
            return;
        }
        updateDisplay();
    }
    function toggleTimer() {
        Tone.start();
        AppState.isRunning = !AppState.isRunning;
        if (AppState.isRunning) {
            UIElements.startPauseBtn.textContent = 'PAUSAR';
            AppState.timerId = setInterval(tick, 1000);
        } else {
            UIElements.startPauseBtn.textContent = 'SEGUIR';
            clearInterval(AppState.timerId);
        }
    }
    // --- LÓGICA DE OPCIONES ---
    function loadSettings() {
        const savedTimes = JSON.parse(localStorage.getItem('pomodoroTimes'));
        if (savedTimes) AppState.TIMES = savedTimes;
        document.getElementById('minutes-pomodoro').value = AppState.TIMES.pomodoro;
        document.getElementById('minutes-shortBreak').value = AppState.TIMES.shortBreak;
        document.getElementById('minutes-longBreak').value = AppState.TIMES.longBreak;
    }
    function saveSettings(e) {
        e.preventDefault();
        AppState.TIMES.pomodoro = parseInt(document.getElementById('minutes-pomodoro').value, 10) || 25;
        AppState.TIMES.shortBreak = parseInt(document.getElementById('minutes-shortBreak').value, 10) || 5;
        AppState.TIMES.longBreak = parseInt(document.getElementById('minutes-longBreak').value, 10) || 15;
        localStorage.setItem('pomodoroTimes', JSON.stringify(AppState.TIMES));
        alert('Tiempos guardados!');
        UIElements.optionsWindow.classList.add('hidden');
        switchMode(AppState.currentMode, true);
    }

    // --- INICIALIZACIÓN GENERAL ---
    function init() {
        loadSettings();
        UIElements.startPauseBtn.addEventListener('click', toggleTimer);
        Object.keys(UIElements.modeButtons).forEach(mode => {
            UIElements.modeButtons[mode].addEventListener('click', () => switchMode(mode, true));
        });
        UIElements.optionsBtn.addEventListener('click', () => UIElements.optionsWindow.classList.toggle('hidden'));
        UIElements.soundBtn.addEventListener('click', () => UIElements.musicPlayer.classList.toggle('hidden'));
        UIElements.tasksBtn.addEventListener('click', () => UIElements.todoListWindow.classList.toggle('hidden'));
        document.getElementById('options-close-btn').addEventListener('click', () => UIElements.optionsWindow.classList.add('hidden'));
        document.getElementById('settings-form').addEventListener('submit', saveSettings);
        
        // Inicializar todos los módulos
        initPhrases();
        initMusicPlayer();
        initTodoList();
        initShimeji();

        // Hacer las ventanas arrastrables y redimensionables
        makeDraggable(UIElements.mainContainer, document.getElementById('main-title-bar'));
        makeDraggable(UIElements.optionsWindow, document.getElementById('options-title-bar'));
        makeDraggable(UIElements.musicPlayer, document.getElementById('player-title-bar'));
        makeDraggable(UIElements.todoListWindow, document.getElementById('todo-title-bar'));
        initResizable(UIElements.todoListWindow);
        
        switchMode('pomodoro', true);
    }

    init();
});