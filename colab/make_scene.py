"""Build a terracotta-army scene and render it with Cycles (GPU if available).
Run:  blender -b -P make_scene.py -- [--blend file.blend]
Settings come from env vars: FRAMES, RES_X, RES_Y, SAMPLES, OUT
"""
import bpy, os, sys, math, random

E = os.environ.get
FRAMES = int(E("FRAMES", "120")); RES_X = int(E("RES_X", "1280")); RES_Y = int(E("RES_Y", "720"))
SAMPLES = int(E("SAMPLES", "64")); OUT = E("OUT", "/content/out/frame_")
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []

if "--blend" in argv:                       # use the user's own scene
    bpy.ops.wm.open_mainfile(filepath=argv[argv.index("--blend") + 1])
    scene = bpy.context.scene
else:                                       # build a demo scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    def mat(name, rgb, rough=0.8):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
        return m
    clay, sand = mat("clay", (0.45, 0.22, 0.13)), mat("sand", (0.55, 0.45, 0.3), 1.0)
    bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(sand)
    random.seed(1)
    for r in range(6):
        for c in range(12):
            x, y = (c - 5.5) * 2.2, r * 3 - 6
            bpy.ops.mesh.primitive_cylinder_add(radius=0.45, depth=1.8, location=(x, y, 1.1), vertices=16)
            body = bpy.context.object; body.data.materials.append(clay)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.33, location=(x, y, 2.3), segments=16, ring_count=10)
            head = bpy.context.object; head.data.materials.append(clay)
            body.rotation_euler[2] = head.rotation_euler[2] = random.uniform(-.15, .15)
    sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 4
    so = bpy.data.objects.new("sun", sun); scene.collection.objects.link(so)
    so.rotation_euler = (math.radians(50), 0, math.radians(30))
    w = bpy.data.worlds.new("w"); w.use_nodes = True; scene.world = w
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.6, 0.7, 0.9, 1)
    cam_d = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_d)
    scene.collection.objects.link(cam); scene.camera = cam
    cam.rotation_euler = (math.radians(78), 0, math.radians(8))
    cam.location = (-14, -14, 3); cam.keyframe_insert("location", frame=1)
    cam.location = (14, -14, 3); cam.keyframe_insert("location", frame=FRAMES)

# ---- fast render settings ----
scene.render.engine = "CYCLES"; c = scene.cycles
c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03
c.use_denoising = True; c.max_bounces = 4; c.caustics_reflective = c.caustics_refractive = False
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RES_X, RES_Y, 100
scene.render.use_persistent_data = True
scene.frame_start, scene.frame_end = 1, FRAMES; scene.render.fps = 24
scene.render.image_settings.file_format = "PNG"; scene.render.filepath = OUT

prefs = bpy.context.preferences.addons["cycles"].preferences
used = "CPU"
for dev_type in ("OPTIX", "CUDA", "HIP", "METAL"):
    try:
        prefs.compute_device_type = dev_type; prefs.get_devices()
        gpus = [d for d in prefs.devices if d.type != "CPU"]
        if gpus:
            for d in prefs.devices: d.use = d.type != "CPU"
            c.device = "GPU"; used = dev_type; break
    except Exception: pass
else:
    c.device = "CPU"
print(f"RENDER_DEVICE={used} FRAMES={FRAMES} RES={RES_X}x{RES_Y} SAMPLES={SAMPLES}", flush=True)
bpy.ops.render.render(animation=True)
print("RENDER_DONE", flush=True)
