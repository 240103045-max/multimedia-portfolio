# Multimedia Portfolio

MMS102 Final Project — Interactive Multimedia Portfolio Website

## Homepage prototype

Run `python3 serve.py` from the project directory and open `http://localhost:8000/`.

The homepage introduces Ayala and links to four separate HTML pages: Image Editing, Video Editing, Audio Editing and 3D Graphics. The Video Editing page contains four local films. The development server supports byte-range requests so browsers can seek through them. The chrome ribbon is original procedural geometry. Three.js renders its material and reflections in real time. Canvas 2D adds pointer-responsive marks to the exhibit. GSAP handles the introductory typography and magnetic link. Native smooth scrolling and CSS View Transitions support anchor navigation and the same-origin chapter pages. The static sculpture is a render of the same geometry.

Dependencies shipped under `assets/vendor`: [Three.js](https://threejs.org/) and [GSAP](https://gsap.com/). Typeface: [Space Grotesk](https://github.com/floriankarsten/space-grotesk), SIL Open Font License. The prototype runs locally with no build step.
