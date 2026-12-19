# Multimedia Portfolio

MMS102 Final Project — Interactive Multimedia Portfolio Website

## Ayala — selected work

Run `python3 serve.py` from the project directory and open http://127.0.0.1:8000/. The local server supports byte-range requests for video playback.

The home page and Image Editing share a photo viewer with thumbnails, swipe gestures, arrow keys and a full-window dialog. The first pair shows the Lightroom edit and original of Beyond the Clouds. Canvas 2D draws the before/after comparison. The home gallery filters photography, four films and the Maya headphone model. Audio Editing currently shows a decorative waveform pending audio submissions.

CSS animates photo crossfades, thumbnail zooms and menu transitions. Same-origin page transitions use the View Transitions API where available. Reduced-motion preferences disable these effects.

The interactive OBJ viewer uses bundled [Three.js](https://threejs.org/) and OBJLoader. The bundled [Space Grotesk](https://github.com/floriankarsten/space-grotesk) font is licensed under the SIL Open Font License. No build step is required.
