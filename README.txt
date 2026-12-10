Whittle - ASMR log carving (true voxel/SDF carving, surface-nets meshing in web workers). Serve this folder statically (python3 -m http.server 8000) and open /index.html.
Sound is fully synthesised (no audio files): each cut is a single soft, airy brush; buttons use a very soft, short brush-tap. There is no ambient sound.
Textures: Poly Haven CC0 - veneers white_maple_veneer, oak_veneer_01, cherry_veneer, sapele_veneer (cedar); barks trident_maple_bark, bark_brown_02, sakura_bark, japanese_cedar_bark; HDRI studio_small_03 (1k).
Rings, heartwood/sapwood and end grain are procedural, computed from the 3D position in the shader.
URL options: ?tex=1k or ?tex=2k, ?vox=hi|mid|lo (carving grid resolution).

Controls: Knife / Gouge / Chisel carve; "Sand" is a soft sanding block that relaxes the surface toward its neighbourhood average (rounds edges and gouges, never cuts; undo/redo works per stroke, quiet sanding sound).
Spin: the arrow buttons turn the log by themselves (left/right about the log's own axis, up/down tumble it); tap again to stop, tap another to change direction; the three bars set slow / medium / fast. The spin keeps going while you carve or sand, so you can hold the tool still and let the wood turn. The thumb pad still works.
Room: five background swatches (sage, sand, mist, blush, lilac); the choice is remembered.

Power: the scene is only rendered when something changes (render on demand), so an idle log costs no frames. While active, frames are paced to whole multiples of the display refresh: normal mode is capped at 90 fps, battery saver at 40 fps on ~120 Hz screens and 30 fps on 60 Hz screens. Pixel ratio is capped at 1.5 on touch devices and 2 on desktop (1.0 / 1.25 in battery saver). The leaf button (right column) toggles battery saver: coarser carving grid on the next load, lower pixel ratio, lower frame rate, half the shavings. Hidden tabs stop rendering, audio and new mesh jobs. The audio engine suspends after a few seconds of silence.
Keyboard (PC): A/D or Left/Right rotate the log, W/S or Up/Down tilt it, smoothly while held.
Size: the size slider sets the size of the selected tool (each tool remembers its own).
Sanding over bark gradually wears the bark away so the wood underneath shows.
Camera button (round, right column): takes an instant photo of the log on the current room background, with Download and Share.
