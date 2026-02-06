# 🎵 Music Visualizer Desktop App

A stunning, customizable desktop music visualizer built with Electron. It features a transparent, always-on-top window that visualizes your system audio in real-time.

![Icon](assets/icon.png)

## ✨ Features

- **Transparent Background**: Visualizer floats over your other windows
- **Always-on-Top**: Stays visible while you work
- **Intelligent Click-Through**: Passes valid clicks to windows behind it, but lets you interact with controls
- **Real-time Audio**: Captures system audio via microphone/loopback
- **4 Modes**: Bars, Circular, Waveform, Particles
- **Customizable**: Color schemes, sensitivity, smoothing, transparency
- **Draggable & Resizable**: Position it anywhere, resize as needed

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [Git](https://git-scm.com/)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/music-visualizer.git
   cd music-visualizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the application:
   ```bash
   npm start
   ```

## 🛠️ Development

To start the app in development mode with DevTools:

```bash
npm run dev
```

## 📦 Building the Executable

 To package the application for Windows (creates an installer and portable executable):

```bash
npm run dist
```

The output will be in the `dist/` directory.

## 🎮 Controls

### Interaction
- **Move**: Drag the **✥ icon** in the top-right corner
- **Settings**: Click the **⚙️ icon** in the top-right corner
- **Resize**: Enable "Resizable Window" in settings or use the sliders

### Settings Options
- **Visualization Mode**: Choose between Bars, Circular, Wave, or Particles
- **Color Scheme**: Select from preset gradients
- **Sensitivity**: Adjust response to audio volume
- **Smoothing**: Adjust animation smoothness
- **Audio Detection**: Toggle microphone listening on/off

## 🔧 Tech Stack

- **Electron**: Desktop application framework
- **HTML5 Canvas**: High-performance rendering
- **Web Audio API**: Audio analysis and FFT
- **Vanilla JS/CSS**: Lightweight, no heavy frontend frameworks

## 📝 License

MIT License
