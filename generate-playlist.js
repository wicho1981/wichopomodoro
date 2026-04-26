// --- generate-playlist.js ---

const fs = require('fs');
const path = require('path');

const musicFolderPath = path.join(__dirname, 'music');
const timoFolderPath = path.join(musicFolderPath, 'timo');

console.log('--- Limpiando y Renombrando Canciones ---');

// Función para limpiar el nombre de la canción (MEJORADA)
function getCleanSongName(filename) {
    let name = filename.replace('.mp3', ''); // Quita la extensión

    // Elimina todo lo que esté entre paréntesis o corchetes
    name = name.replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '');

    // Elimina prefijos comunes
    const prefixes = [
        'Elenco de Soy Luna, Karol Sevilla - ', 'Elenco de Soy Luna - ',
        'Karol Sevilla, Elenco de Soy Luna - ', 'Karol Sevilla - ',
        'Michael Ronda, Elenco de Soy Luna - ', 'Michael Ronda - ',
        'Ruggero Pasquarelli, Elenco de Soy Luna - ', 'Ruggero Pasquarelli - ',
        'Chiara Parravicini, Elenco de Soy Luna - ', 'Videoclipe _',
        'Soy Luna 2 - Letra ', 'Soy Luna_ ', 'Matteo le canta _Siento_ a Luna _ Greek Subs'
    ];
    prefixes.forEach(prefix => {
        if (name.trim().startsWith(prefix)) {
            name = name.trim().substring(prefix.length);
        }
    });
    
    // Elimina texto después de un guion (ej. "Borrar Tu Mirada  - Soy Luna 3")
    if (name.includes(' - ')) {
        name = name.split(' - ')[0];
    }

    // Reemplaza guiones bajos por espacios
    name = name.replace(/_/g, ' ');
    
    // Pone en mayúscula la primera letra de cada palabra
    name = name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');

    // Quita espacios extra
    return name.trim();
}


// Proceso de renombrado
const files = fs.readdirSync(timoFolderPath);

files.forEach(file => {
    if (file.endsWith('.mp3')) {
        const oldPath = path.join(timoFolderPath, file);
        const cleanName = getCleanSongName(file);
        const newFilename = `${cleanName}.mp3`;
        const newPath = path.join(timoFolderPath, newFilename);

        if (file !== newFilename) {
            try {
                fs.renameSync(oldPath, newPath);
                console.log(`Renombrado: "${file}"  ->  "${newFilename}"`);
            } catch (err) {
                // Maneja el caso de que ya exista un archivo con el mismo nombre
                if (err.code === 'EEXIST') {
                    console.warn(`Advertencia: Ya existe un archivo llamado "${newFilename}". Se eliminará el archivo original duplicado: "${file}"`);
                    fs.unlinkSync(oldPath);
                } else {
                    console.error(`Error al renombrar "${file}":`, err.message);
                }
            }
        }
    }
});

console.log('\n--- Generando Nuevo Manifest ---');

// Ahora leemos los archivos con sus nuevos nombres
const timoSongs = fs.readdirSync(timoFolderPath)
    .filter(file => file.endsWith('.mp3'))
    .map(file => `timo/${file}`);

console.log(`Se encontraron ${timoSongs.length} canciones en la lista de descanso.`);

const pomodoroSongs = fs.readdirSync(musicFolderPath)
    .filter(file => file.endsWith('.mp3') && file.startsWith('ruido'));

console.log(`Se encontró ${pomodoroSongs.length} archivo de ruido blanco.`);

const manifestData = {
    pomodoro: pomodoroSongs,
    break: timoSongs,
};

const manifestContent = JSON.stringify(manifestData, null, 4);

fs.writeFileSync(path.join(__dirname, 'music-manifest.json'), manifestContent);

console.log('\n¡Éxito! El archivo "music-manifest.json" ha sido actualizado con los nombres limpios.');
console.log('¡Tus archivos de música también han sido renombrados!');