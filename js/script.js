// --- Configuración de la Animación ---
const SPRITE_DATA_URL = 'json/mundo.json'; // Ruta al archivo JSON
const ANIMATION_NAME = 'Default'; // Nombre del "clip" que quieres reproducir
const FRAME_RATE = 24; // Fotogramas por segundo (ajusta para cambiar la velocidad)
const FACT_CHANGE_INTERVAL = 7000; // ms para cambiar datos (7 segundos)

// --- Lógica de la Animación ---

// --- Selección de Elementos del DOM ---
const spriteElement = document.querySelector('.sprite');
const leftLabelSpan = document.querySelector('.info-panel.left h2 .fade-text');
const leftValueSpan = document.querySelector('.info-panel.left p .fade-text');
const rightLabelSpan = document.querySelector('.info-panel.right h2 .fade-text');
const rightValueSpan = document.querySelector('.info-panel.right p .fade-text');
const allTextSpans = [leftLabelSpan, leftValueSpan, rightLabelSpan, rightValueSpan];

// --- Datos Dinámicos ---
const planetFacts = [
    { labelLeft: 'Diámetro', valueLeft: '12,742 km', labelRight: 'Población', valueRight: '~8.1 mil millones' },
    { labelLeft: 'Masa', valueLeft: '5.97 x 10^24 kg', labelRight: 'Gravedad', valueRight: '9.807 m/s²' },
    { labelLeft: 'Superficie', valueLeft: '510.1M km²', labelRight: 'Un día', valueRight: '~24 horas' },
    { labelLeft: 'Dist. al Sol', valueLeft: '149.6M km', labelRight: 'Edad', valueRight: '4.54 mil millones años' },
];
let factIndex = 0;

let frameIndex = 0; // El índice del fotograma actual.
let animationFrames = []; // Aquí guardaremos los datos de los fotogramas.
let allFrameData = []; // Aquí guardaremos todos los rectángulos de la hoja.
let animationFrameId; // Variable para controlar el bucle de animación.
let lastFrameTime = 0; // Para controlar la velocidad con requestAnimationFrame

/**
 * Función principal que carga los datos y comienza la animación.
 */
async function initializeAnimation() {
    try {
        // 1. Cargar el archivo JSON usando fetch.
        const response = await fetch(SPRITE_DATA_URL);
        if (!response.ok) {
            throw new Error(`Error al cargar el JSON: ${response.statusText}`);
        }
        const spriteData = await response.json();

        // 2. Almacenar todos los datos de los fotogramas para fácil acceso.
        allFrameData = spriteData.frames;

        // 2.1. Establecer el tamaño del sprite dinámicamente desde el primer fotograma.
        const firstFrameData = allFrameData[0];
        if (firstFrameData) {
            spriteElement.style.width = `${firstFrameData.rect.w}px`;
            spriteElement.style.height = `${firstFrameData.rect.h}px`;
        } else {
            throw new Error("No se encontraron datos de fotogramas en el JSON.");
        }

        // 3. Encontrar la secuencia de animación que queremos reproducir.
        const animationClip = spriteData.meta.clips.find(clip => clip.name === ANIMATION_NAME);
        if (!animationClip) {
            throw new Error(`No se encontró la animación llamada "${ANIMATION_NAME}"`);
        }
        animationFrames = animationClip.frames;

        // 4. Iniciar el bucle de la animación.
        animationFrameId = requestAnimationFrame(animationLoop);

        // 5. Iniciar la rotación de datos de los paneles informativos.
        setTimeout(() => {
            updateInfoPanels(); // Primera actualización
            setInterval(updateInfoPanels, FACT_CHANGE_INTERVAL);
        }, FACT_CHANGE_INTERVAL);

    } catch (error) {
        console.error("No se pudo inicializar la animación:", error);
        spriteElement.textContent = "Error"; // Muestra un error en el sprite.
    }
}

/**
 * El bucle de animación que se ejecuta en cada frame del navegador.
 * Usa requestAnimationFrame para un rendimiento óptimo.
 * @param {number} currentTime - El tiempo actual proporcionado por requestAnimationFrame.
 */
function animationLoop(currentTime) {
    // Solicita el próximo fotograma para crear un bucle continuo.
    animationFrameId = requestAnimationFrame(animationLoop);

    const timeSinceLastFrame = currentTime - lastFrameTime;
    const intervalTime = 1000 / FRAME_RATE; // Tiempo en ms entre fotogramas.

    // Si no ha pasado suficiente tiempo, no actualices el fotograma.
    if (timeSinceLastFrame < intervalTime) {
        return;
    }

    // Actualiza el tiempo del último fotograma, ajustando por el tiempo sobrante.
    lastFrameTime = currentTime - (timeSinceLastFrame % intervalTime);

    // Obtiene el ID del fotograma actual de nuestra secuencia.
    const currentFrameId = animationFrames[frameIndex];
    
    // Busca los datos de ese fotograma (su rectángulo x, y).
    const frameData = allFrameData[currentFrameId];

    if (frameData) {
        const xPos = -frameData.rect.x;
        const yPos = -frameData.rect.y;
        spriteElement.style.backgroundPosition = `${xPos}px ${yPos}px`;
    }
    
    // Avanza al siguiente fotograma y reinicia si es necesario.
    frameIndex++;
    if (frameIndex >= animationFrames.length) {
        frameIndex = 0;
    }
}

/**
 * Actualiza los paneles de información con nuevos datos y un efecto de fundido.
 */
function updateInfoPanels() {
    // 1. Aplica la clase para iniciar el fundido de salida (fade-out).
    allTextSpans.forEach(span => span.classList.add('is-fading'));

    // 2. Espera a que termine la animación de salida para cambiar el texto.
    setTimeout(() => {
        // Avanza al siguiente dato, volviendo al inicio si es necesario.
        factIndex = (factIndex + 1) % planetFacts.length;
        const currentFact = planetFacts[factIndex];

        // Actualiza el contenido del texto.
        leftLabelSpan.textContent = currentFact.labelLeft;
        leftValueSpan.textContent = currentFact.valueLeft;
        rightLabelSpan.textContent = currentFact.labelRight;
        rightValueSpan.textContent = currentFact.valueRight;

        // 3. Quita la clase para iniciar el fundido de entrada (fade-in).
        allTextSpans.forEach(span => span.classList.remove('is-fading'));

    }, 500); // Este tiempo debe coincidir con la duración de la transición en SCSS/CSS.
}

// Llama a la función principal para que todo comience.
initializeAnimation();