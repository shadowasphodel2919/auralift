// Audio Processor - Handles audio capture and FFT analysis
class AudioProcessor {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.bufferLength = 0;
        this.source = null;
        this.isActive = false;
        this.enabled = true;
        this.smoothingFactor = 0.8;
    }

    async initialize() {
        try {
            // Create audio context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // Create analyser node
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = this.smoothingFactor;

            this.bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(this.bufferLength);

            // Try to capture system audio
            await this.captureSystemAudio();

            return true;
        } catch (error) {
            console.error('Failed to initialize audio:', error);
            return false;
        }
    }

    async captureSystemAudio() {
        try {
            // Request microphone access (in Electron, we'll capture system audio)
            // For now, we'll use microphone as a fallback
            // In production, you'd use a native module for system audio capture
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });

            this.source = this.audioContext.createMediaStreamSource(stream);
            this.source.connect(this.analyser);
            this.isActive = true;

            return true;
        } catch (error) {
            console.error('Failed to capture audio:', error);
            // Try to use existing audio element as fallback
            this.tryAudioElementCapture();
            return false;
        }
    }

    tryAudioElementCapture() {
        // Fallback: try to capture from any audio/video elements on the page
        const audioElements = document.querySelectorAll('audio, video');
        if (audioElements.length > 0) {
            this.source = this.audioContext.createMediaElementSource(audioElements[0]);
            this.source.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);
            this.isActive = true;
        }
    }

    getFrequencyData(barCount = 64) {
        if (!this.analyser) return new Array(barCount).fill(0);

        this.analyser.getByteFrequencyData(this.dataArray);

        // Downsample to desired bar count
        const data = new Array(barCount);
        const samplesPerBar = Math.floor(this.bufferLength / barCount);

        for (let i = 0; i < barCount; i++) {
            let sum = 0;
            const start = i * samplesPerBar;
            const end = start + samplesPerBar;

            for (let j = start; j < end; j++) {
                sum += this.dataArray[j];
            }

            data[i] = sum / samplesPerBar;
        }

        return data;
    }

    getWaveformData() {
        if (!this.analyser) return new Array(this.bufferLength).fill(128);

        const waveformData = new Uint8Array(this.bufferLength);
        this.analyser.getByteTimeDomainData(waveformData);
        return Array.from(waveformData);
    }

    setSmoothing(value) {
        this.smoothingFactor = value;
        if (this.analyser) {
            this.analyser.smoothingTimeConstant = value;
        }
    }

    getAverageVolume() {
        if (!this.analyser) return 0;

        this.analyser.getByteFrequencyData(this.dataArray);
        let sum = 0;
        for (let i = 0; i < this.bufferLength; i++) {
            sum += this.dataArray[i];
        }
        return sum / this.bufferLength;
    }

    isAudioActive() {
        return this.isActive && this.getAverageVolume() > 0.5;
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    suspend() {
        if (this.audioContext && this.audioContext.state === 'running') {
            this.audioContext.suspend();
        }
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (enabled) {
            this.resume();
        } else {
            this.suspend();
        }
    }

    isEnabled() {
        return this.enabled;
    }
}

// Export for use in other scripts
window.AudioProcessor = AudioProcessor;
