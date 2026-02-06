// Settings Manager - Handles persistence and retrieval of user settings
class SettingsManager {
    constructor() {
        this.defaultSettings = {
            mode: 'bars',
            colors: ['#ff006e', '#8338ec', '#3a86ff'],
            sensitivity: 100,
            smoothing: 0.8,
            barCount: 64,
            opacity: 90,
            mirrorMode: false,
            clickThrough: false,
            audioEnabled: true,
            resizableWindow: false,
            windowWidth: 800,
            windowHeight: 200
        };

        this.settings = this.loadSettings();
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem('visualizer-settings');
            if (saved) {
                return { ...this.defaultSettings, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.error('Failed to load settings:', e);
        }
        return { ...this.defaultSettings };
    }

    saveSettings(settings) {
        try {
            this.settings = { ...this.settings, ...settings };
            localStorage.setItem('visualizer-settings', JSON.stringify(this.settings));
            return true;
        } catch (e) {
            console.error('Failed to save settings:', e);
            return false;
        }
    }

    getSetting(key) {
        return this.settings[key];
    }

    setSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings(this.settings);
    }

    getAllSettings() {
        return { ...this.settings };
    }

    resetToDefaults() {
        this.settings = { ...this.defaultSettings };
        this.saveSettings(this.settings);
        return this.settings;
    }
}

// Export for use in other scripts
window.SettingsManager = SettingsManager;
