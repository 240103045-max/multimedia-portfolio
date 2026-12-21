# Multimedia Portfolio

MMS102 Final Project — Interactive Multimedia Portfolio Website

## Local preview

Run `python3 serve.py` from the project directory and open `http://localhost:8000/`.

The homepage links to Image Editing, Video Editing, Audio Editing, 3D Graphics and Game Design. Pause motion stops the scrolling title. The site respects reduced motion. The local server supports seeking through media. Canvas 2D draws the audio waveforms. Three.js renders the interactive models.

## Game Design

BAUYRSAQ is a team project. The playable preview contains only the Kitchen scene, built with Unity 6000.6.0f1 for WebGL. The player downloads the build after pressing Play level. Use a WebGL 2 browser with a keyboard and mouse. Collect three keys, unlock the window and jump through it. Play Again restarts the level.

Keep the files in `assets/game` together. The Unity loader handles gzip decompression on static hosts. No Unity installation is needed to play.

Dependencies shipped under `assets/vendor`: [Three.js](https://threejs.org/) and [GSAP](https://gsap.com/). Typeface: [Space Grotesk](https://github.com/floriankarsten/space-grotesk), SIL Open Font License. The website runs locally with no build step.
