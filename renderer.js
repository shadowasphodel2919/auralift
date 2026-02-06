// Main Renderer - Handles visualization and UI
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

// Initialize managers
const settingsManager = new SettingsManager();
const audioProcessor = new AudioProcessor();

// State
let animationId = null;
let currentSettings = settingsManager.getAllSettings();
let particles = [];

// Resize canvas to window size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Initialize audio
async function initAudio() {
    const success = await audioProcessor.initialize();
    updateAudioStatus(success);

    if (success) {
        // Resume audio context on user interaction
        document.addEventListener('click', () => {
            audioProcessor.resume();
        }, { once: true });
    }
}

// Update audio status indicator
function updateAudioStatus(isActive) {
    const indicator = document.getElementById('audioStatus');
    const text = document.getElementById('audioStatusText');

    if (isActive) {
        indicator.classList.add('active');
        text.textContent = 'Audio detected';
    } else {
        indicator.classList.remove('active');
        text.textContent = 'Waiting for audio...';
    }
}

// Visualization Modes
function drawBars(frequencyData, colors, sensitivity, mirror) {
    const barCount = frequencyData.length;
    const barWidth = canvas.width / barCount;
    const heightScale = (canvas.height / 255) * (sensitivity / 100);

    for (let i = 0; i < barCount; i++) {
        const barHeight = frequencyData[i] * heightScale;
        const x = i * barWidth;
        const y = mirror ? canvas.height / 2 - barHeight / 2 : canvas.height - barHeight;

        // Create gradient for each bar
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        const colorIndex = Math.floor((i / barCount) * colors.length);
        const nextColorIndex = (colorIndex + 1) % colors.length;

        gradient.addColorStop(0, colors[colorIndex]);
        gradient.addColorStop(1, colors[nextColorIndex]);

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth - 2, barHeight);

        // Mirror effect
        if (mirror) {
            ctx.fillRect(x, canvas.height / 2 + barHeight / 2, barWidth - 2, barHeight);
        }
    }
}

function drawCircular(frequencyData, colors, sensitivity) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) * 0.25;
    const barCount = frequencyData.length;
    const angleStep = (Math.PI * 2) / barCount;

    for (let i = 0; i < barCount; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const barHeight = (frequencyData[i] / 255) * radius * (sensitivity / 100);

        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;
        const x2 = centerX + Math.cos(angle) * (radius + barHeight);
        const y2 = centerY + Math.sin(angle) * (radius + barHeight);

        // Color gradient
        const colorIndex = Math.floor((i / barCount) * colors.length);
        const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
        gradient.addColorStop(0, colors[colorIndex]);
        gradient.addColorStop(1, colors[(colorIndex + 1) % colors.length]);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = (360 / barCount) * 1.5;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    // Draw center circle
    const avgVolume = frequencyData.reduce((a, b) => a + b, 0) / frequencyData.length;
    const centerRadius = (avgVolume / 255) * 30 + 10;

    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, centerRadius);
    centerGradient.addColorStop(0, colors[0]);
    centerGradient.addColorStop(1, colors[colors.length - 1]);

    ctx.fillStyle = centerGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, centerRadius, 0, Math.PI * 2);
    ctx.fill();
}

function drawWaveform(waveformData, colors, sensitivity) {
    const sliceWidth = canvas.width / waveformData.length;
    const heightScale = (canvas.height / 255) * (sensitivity / 100);

    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    colors.forEach((color, i) => {
        gradient.addColorStop(i / (colors.length - 1), color);
    });

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();

    for (let i = 0; i < waveformData.length; i++) {
        const x = i * sliceWidth;
        const y = ((waveformData[i] - 128) / 128) * (canvas.height / 2) * (sensitivity / 100) + canvas.height / 2;

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.stroke();

    // Add glow effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = colors[0];
    ctx.stroke();
    ctx.shadowBlur = 0;
}

function drawParticles(frequencyData, colors, sensitivity) {
    const avgVolume = frequencyData.reduce((a, b) => a + b, 0) / frequencyData.length;

    // Create new particles based on audio
    if (avgVolume > 10 && particles.length < 200) {
        const particleCount = Math.floor(avgVolume / 20);
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: canvas.height,
                vx: (Math.random() - 0.5) * 4,
                vy: -Math.random() * 8 - 2,
                size: Math.random() * 4 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1.0
            });
        }
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Update position
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2; // Gravity
        p.life -= 0.01;

        // Remove dead particles
        if (p.life <= 0 || p.y > canvas.height) {
            particles.splice(i, 1);
            continue;
        }

        // Draw particle
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1.0;

    // Draw frequency bars in background
    const barCount = 32;
    const barWidth = canvas.width / barCount;
    const heightScale = (canvas.height / 255) * (sensitivity / 100) * 0.5;

    for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor((i / barCount) * frequencyData.length);
        const barHeight = frequencyData[dataIndex] * heightScale;
        const x = i * barWidth;
        const y = canvas.height - barHeight;

        ctx.fillStyle = colors[Math.floor((i / barCount) * colors.length)];
        ctx.globalAlpha = 0.3;
        ctx.fillRect(x, y, barWidth - 2, barHeight);
    }

    ctx.globalAlpha = 1.0;
}

// Main render loop
function render() {
    // Clear canvas with transparency
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply opacity
    ctx.globalAlpha = currentSettings.opacity / 100;

    // Get audio data
    const frequencyData = audioProcessor.getFrequencyData(currentSettings.barCount);
    const waveformData = audioProcessor.getWaveformData();

    // Update audio status
    if (audioProcessor.isAudioActive()) {
        updateAudioStatus(true);
    }

    // Render based on mode
    switch (currentSettings.mode) {
        case 'bars':
            drawBars(frequencyData, currentSettings.colors, currentSettings.sensitivity, currentSettings.mirrorMode);
            break;
        case 'circular':
            drawCircular(frequencyData, currentSettings.colors, currentSettings.sensitivity);
            break;
        case 'waveform':
            drawWaveform(waveformData, currentSettings.colors, currentSettings.sensitivity);
            break;
        case 'particles':
            drawParticles(frequencyData, currentSettings.colors, currentSettings.sensitivity);
            break;
    }

    ctx.globalAlpha = 1.0;

    animationId = requestAnimationFrame(render);
}

// UI Controls
const controlPanel = document.getElementById('controlPanel');
const togglePanelBtn = document.getElementById('togglePanel');
const closePanelBtn = document.getElementById('closePanel');

togglePanelBtn.addEventListener('click', () => {
    controlPanel.classList.add('visible');
    togglePanelBtn.classList.add('hidden');
});

closePanelBtn.addEventListener('click', () => {
    controlPanel.classList.remove('visible');
    togglePanelBtn.classList.remove('hidden');
});

// Mode buttons
document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentSettings.mode = btn.dataset.mode;
        settingsManager.setSetting('mode', currentSettings.mode);

        // Show/hide bar count control
        document.getElementById('barCountGroup').style.display =
            currentSettings.mode === 'bars' ? 'block' : 'none';
    });
});

// Color presets
document.querySelectorAll('.color-preset').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.color-preset').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentSettings.colors = JSON.parse(btn.dataset.colors);
        settingsManager.setSetting('colors', currentSettings.colors);
    });
});

// Sliders
const sensitivity = document.getElementById('sensitivity');
const sensitivityValue = document.getElementById('sensitivityValue');
sensitivity.addEventListener('input', (e) => {
    currentSettings.sensitivity = parseInt(e.target.value);
    sensitivityValue.textContent = currentSettings.sensitivity;
    settingsManager.setSetting('sensitivity', currentSettings.sensitivity);
});

const smoothing = document.getElementById('smoothing');
const smoothingValue = document.getElementById('smoothingValue');
smoothing.addEventListener('input', (e) => {
    const value = parseInt(e.target.value) / 100;
    currentSettings.smoothing = value;
    smoothingValue.textContent = value.toFixed(2);
    audioProcessor.setSmoothing(value);
    settingsManager.setSetting('smoothing', value);
});

const barCount = document.getElementById('barCount');
const barCountValue = document.getElementById('barCountValue');
barCount.addEventListener('input', (e) => {
    currentSettings.barCount = parseInt(e.target.value);
    barCountValue.textContent = currentSettings.barCount;
    settingsManager.setSetting('barCount', currentSettings.barCount);
});

const opacity = document.getElementById('opacity');
const opacityValue = document.getElementById('opacityValue');
opacity.addEventListener('input', (e) => {
    currentSettings.opacity = parseInt(e.target.value);
    opacityValue.textContent = currentSettings.opacity;
    settingsManager.setSetting('opacity', currentSettings.opacity);
});

// Window size controls
const windowWidth = document.getElementById('windowWidth');
const widthValue = document.getElementById('widthValue');
const windowHeight = document.getElementById('windowHeight');
const heightValue = document.getElementById('heightValue');

// Load current window size
if (window.electronAPI && window.electronAPI.getWindowSize) {
    window.electronAPI.getWindowSize().then(size => {
        windowWidth.value = size.width;
        widthValue.textContent = size.width;
        windowHeight.value = size.height;
        heightValue.textContent = size.height;
        currentSettings.windowWidth = size.width;
        currentSettings.windowHeight = size.height;
    });
}

windowWidth.addEventListener('input', (e) => {
    const width = parseInt(e.target.value);
    widthValue.textContent = width;
    currentSettings.windowWidth = width;
    settingsManager.setSetting('windowWidth', width);
    if (window.electronAPI) {
        window.electronAPI.setWindowSize(width, currentSettings.windowHeight);
    }
});

windowHeight.addEventListener('input', (e) => {
    const height = parseInt(e.target.value);
    heightValue.textContent = height;
    currentSettings.windowHeight = height;
    settingsManager.setSetting('windowHeight', height);
    if (window.electronAPI) {
        window.electronAPI.setWindowSize(currentSettings.windowWidth, height);
    }
});

// Checkboxes
const audioEnabled = document.getElementById('audioEnabled');
audioEnabled.addEventListener('change', (e) => {
    currentSettings.audioEnabled = e.target.checked;
    settingsManager.setSetting('audioEnabled', currentSettings.audioEnabled);
    audioProcessor.setEnabled(e.target.checked);
    updateAudioStatus(e.target.checked && audioProcessor.isActive);
});

const resizableWindow = document.getElementById('resizableWindow');
resizableWindow.addEventListener('change', (e) => {
    currentSettings.resizableWindow = e.target.checked;
    settingsManager.setSetting('resizableWindow', currentSettings.resizableWindow);
    if (window.electronAPI) {
        window.electronAPI.toggleResizable(e.target.checked);
    }
});

const mirrorMode = document.getElementById('mirrorMode');
mirrorMode.addEventListener('change', (e) => {
    currentSettings.mirrorMode = e.target.checked;
    settingsManager.setSetting('mirrorMode', currentSettings.mirrorMode);
});

// Intelligent Mouse Tracking
window.addEventListener('mousemove', (event) => {
    if (!window.electronAPI) return;

    // Check if mouse is over interactive zone or control panel
    const element = document.elementFromPoint(event.clientX, event.clientY);
    const isInteractive = element && (
        element.closest('.interactive-zone') ||
        element.closest('.control-panel') ||
        element.tagName === 'INPUT' || // Sliders
        element.tagName === 'BUTTON'
    );

    if (isInteractive) {
        window.electronAPI.setIgnoreMouseEvents(false);
    } else {
        window.electronAPI.setIgnoreMouseEvents(true, { forward: true });
    }
});

// Load saved settings into UI
function loadSettingsIntoUI() {
    // Mode
    document.querySelectorAll('.mode-btn').forEach(btn => {
        if (btn.dataset.mode === currentSettings.mode) {
            btn.classList.add('active');
        }
    });

    // Colors
    document.querySelectorAll('.color-preset').forEach(btn => {
        const colors = JSON.parse(btn.dataset.colors);
        if (JSON.stringify(colors) === JSON.stringify(currentSettings.colors)) {
            btn.classList.add('active');
        }
    });

    // Sliders
    sensitivity.value = currentSettings.sensitivity;
    sensitivityValue.textContent = currentSettings.sensitivity;

    smoothing.value = currentSettings.smoothing * 100;
    smoothingValue.textContent = currentSettings.smoothing.toFixed(2);

    barCount.value = currentSettings.barCount;
    barCountValue.textContent = currentSettings.barCount;

    opacity.value = currentSettings.opacity;
    opacityValue.textContent = currentSettings.opacity;

    // Checkboxes
    audioEnabled.checked = currentSettings.audioEnabled !== undefined ? currentSettings.audioEnabled : true;
    resizableWindow.checked = currentSettings.resizableWindow || false;
    mirrorMode.checked = currentSettings.mirrorMode;

    // Set audio processor state
    if (audioProcessor) {
        audioProcessor.setEnabled(currentSettings.audioEnabled !== undefined ? currentSettings.audioEnabled : true);
    }

    // Show/hide bar count
    document.getElementById('barCountGroup').style.display =
        currentSettings.mode === 'bars' ? 'block' : 'none';
}

// Initialize
async function init() {
    loadSettingsIntoUI();
    await initAudio();
    render();
}

init();
