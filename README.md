# Multimedia Portfolio

MMS102 Final Project — Interactive Multimedia Portfolio Website

## Ayala — selected work

Run `python3 serve.py` from the project directory and open http://127.0.0.1:8000/. The local server supports byte-range requests for video playback.

Image Editing features four photo projects by Ayala. Select a cover with the thumbnails, swipe or use arrow keys. Drag the Canvas 2D divider or use the keyboard to compare the original and edit. Open Full screen and press Escape to return. Photography uses CSS fades on entry and honors reduced motion. The home page has a draggable comparison of Beyond the Clouds, dedicated Photography, Film, 3D and Audio sections, a four-film player, an interactive Maya headphone model and a Works directory. Audio Editing currently shows a decorative waveform pending audio submissions.

CSS animates photo crossfades, thumbnail zooms and menu transitions. Same-origin page transitions use the View Transitions API where available. Reduced-motion preferences disable these effects.

The interactive OBJ viewer uses bundled [Three.js](https://threejs.org/) and OBJLoader. The bundled [Space Grotesk](https://github.com/floriankarsten/space-grotesk) font is licensed under the SIL Open Font License. No build step is required.
