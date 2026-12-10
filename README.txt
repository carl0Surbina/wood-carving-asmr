Whittle - ASMR log carving (true voxel/SDF carving, surface-nets meshing in web workers). Serve this folder statically (python3 -m http.server 8000) and open /index.html.
Sound is fully synthesised (no audio files): each cut is a single soft, airy brush; buttons use a very soft, short brush-tap. There is no ambient sound.
Textures: Poly Haven CC0 - veneers white_maple_veneer, oak_veneer_01, cherry_veneer, sapele_veneer (cedar); barks trident_maple_bark, bark_brown_02, sakura_bark, japanese_cedar_bark; HDRI studio_small_03 (1k).
Rings, heartwood/sapwood and end grain are procedural, computed from the 3D position in the shader.
URL options: ?tex=1k or ?tex=2k, ?vox=hi|mid|lo (carving grid resolution).
