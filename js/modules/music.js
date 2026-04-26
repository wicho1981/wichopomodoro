const audioPlayer = new Audio();
let fullPlaylistData = {}; // Almacenará todo el manifest.json
let activePlaylist = []; // La lista de reproducción actual (ruido o canciones)
let currentSongIndex = 0;
let wasPlayingBeforeSwitch = false; // Para saber si debe empezar a sonar sola

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function loadPlaylist() {
    try {
        const response = await fetch('music-manifest.json');
        if (!response.ok) throw new Error('No se encontró music-manifest.json');
        fullPlaylistData = await response.json();
    } catch (error) {
        console.error("Error al cargar la lista de reproducción:", error);
        document.getElementById('song-title').textContent = "Error al cargar";
    }
}

// FUNCIÓN CLAVE ACTUALIZADA
function updatePlaylistForMode(mode) {
    // Guarda si la música estaba sonando antes del cambio
    wasPlayingBeforeSwitch = !audioPlayer.paused;
    
    // Detiene y resetea el reproductor
    audioPlayer.pause();
    audioPlayer.src = '';
    document.getElementById('player-play-pause-btn').innerHTML = '▶';
    
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (mode === 'pomodoro') {
        activePlaylist = fullPlaylistData.pomodoro || [];
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        prevBtn.style.opacity = '0.5';
        nextBtn.style.opacity = '0.5';
    } else { // 'shortBreak' o 'longBreak'
        activePlaylist = fullPlaylistData.break || [];
        prevBtn.disabled = false;
        nextBtn.disabled = false;
        prevBtn.style.opacity = '1';
        nextBtn.style.opacity = '1';
    }

    currentSongIndex = 0;
    updatePlayerUI();

    // Si la música estaba sonando antes, empieza a reproducir la nueva lista automáticamente
    if (wasPlayingBeforeSwitch) {
        playSong();
    }
}


function updatePlayerUI() {
    if (!activePlaylist || activePlaylist.length === 0) {
        document.getElementById('song-title').textContent = "No hay canciones";
        document.getElementById('song-time').textContent = "00:00 / 00:00";
        document.getElementById('progress-bar').value = 0;
        return;
    }
    const songFile = activePlaylist[currentSongIndex];
    const displayName = songFile.split('/').pop().replace('.mp3', '').replace(/TIMØ - /g, '');
    document.getElementById('song-title').textContent = displayName;
}

function playSong() {
    if (!activePlaylist || activePlaylist.length === 0) return;
    
    const songFile = activePlaylist[currentSongIndex];
    // Usamos encodeURIComponent para manejar caracteres especiales como '%'
    audioPlayer.src = `music/${encodeURIComponent(songFile)}`;
    audioPlayer.play();
    document.getElementById('player-play-pause-btn').innerHTML = '❚❚';
    updatePlayerUI();
}

function togglePlayPause() {
    if (!activePlaylist || activePlaylist.length === 0) return;
    
    if (audioPlayer.paused) {
        // Si no tiene 'src', es la primera vez que se toca esta playlist
        if (!audioPlayer.src || audioPlayer.src === window.location.href) {
            playSong();
        } else {
            audioPlayer.play();
        }
        document.getElementById('player-play-pause-btn').innerHTML = '❚❚';
    } else {
        audioPlayer.pause();
        document.getElementById('player-play-pause-btn').innerHTML = '▶';
    }
}

function nextSong() {
    if (activePlaylist.length <= 1) return;
    currentSongIndex = (currentSongIndex + 1) % activePlaylist.length;
    playSong();
}

function prevSong() {
    if (activePlaylist.length <= 1) return;
    currentSongIndex = (currentSongIndex - 1 + activePlaylist.length) % activePlaylist.length;
    playSong();
}

function initMusicPlayer() {
    loadPlaylist();

    const playerCloseBtn = document.getElementById('player-close-btn');
    const playerPlayPauseBtn = document.getElementById('player-play-pause-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const volumeBar = document.getElementById('volume-bar');
    const progressBar = document.getElementById('progress-bar');
    const songTime = document.getElementById('song-time');

    playerCloseBtn.addEventListener('click', () => document.getElementById('music-player').classList.add('hidden'));
    playerPlayPauseBtn.addEventListener('click', togglePlayPause);
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);

    audioPlayer.addEventListener('ended', nextSong);
    audioPlayer.addEventListener('timeupdate', () => {
        if (audioPlayer.duration) {
            progressBar.value = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            songTime.textContent = `${formatTime(audioPlayer.currentTime)} / ${formatTime(audioPlayer.duration)}`;
        }
    });

    progressBar.addEventListener('input', (e) => {
        if (audioPlayer.duration) audioPlayer.currentTime = (e.target.value / 100) * audioPlayer.duration;
    });
    volumeBar.addEventListener('input', (e) => audioPlayer.volume = e.target.value);
}

export { initMusicPlayer, updatePlaylistForMode };