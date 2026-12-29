"""Extract the Plan B furnishing meshes, diffuse maps and lights from interior-20.

Run from the project root with Python, numpy and Pillow. The generated bundle
also works when the walkthrough is opened directly from disk.
"""
import base64
import io
import json
import struct
import zlib
from pathlib import Path

import numpy as np
from PIL import Image


def read_fbx(path):
    data = path.read_bytes()
    version, = struct.unpack_from("<I", data, 23)
    if version != 7400:
        raise ValueError(f"Expected binary FBX 7400, got {version}")

    def read_node(offset):
        end, count, _, name_size = struct.unpack_from("<IIIB", data, offset)
        offset += 13
        name = data[offset:offset + name_size].decode()
        offset += name_size
        values = []
        for _ in range(count):
            kind = chr(data[offset])
            offset += 1
            if kind in "SR":
                size, = struct.unpack_from("<I", data, offset)
                offset += 4
                value = data[offset:offset + size]
                offset += size
                if kind == "S":
                    value = value.decode("utf8")
            elif kind in "dfilbc":
                _, compressed, size = struct.unpack_from("<III", data, offset)
                offset += 12
                payload = data[offset:offset + size]
                offset += size
                dtype = dict(d="<f8", f="<f4", i="<i4", l="<i8", b="u1", c="u1")[kind]
                value = np.frombuffer(zlib.decompress(payload) if compressed else payload, dtype)
            else:
                fmt = "<" + dict(Y="h", C="?", I="i", F="f", D="d", L="q")[kind]
                value, = struct.unpack_from(fmt, data, offset)
                offset += struct.calcsize(fmt)
            values.append(value)
        children = []
        while offset < end - 13:
            item, offset = read_node(offset)
            children.append(item)
        return (name, values, children), end

    roots = {}
    offset = 27
    while int.from_bytes(data[offset:offset + 4], "little"):
        item, offset = read_node(offset)
        roots[item[0]] = item
    return roots


def child(node, key):
    return next(item for item in node[2] if item[0] == key)


def value(node, key):
    return child(node, key)[1][0]


def properties(node):
    return {entry[1][0]: entry[1][4:] for entry in child(node, "Properties70")[2]}


def export_mesh(node, basis, size=None, offset=None, material_slot=None):
    # Fit to the furniture footprint in metres. Keep the source corner UVs and
    # split shading normals at the same seams as the FBX.
    vertices = value(node, "Vertices").reshape(-1, 3) @ basis.T
    if size is not None:
        bounds = np.ptp(vertices, axis=0)
        scale = np.divide(size, bounds, out=np.ones(3), where=bounds > 1e-6)
        vertices -= (vertices.max(0) + vertices.min(0)) / 2
        vertices[:, 1] -= vertices[:, 1].min()
        vertices *= scale
        basis = np.diag(scale) @ basis
    if offset is not None:
        vertices += offset
    normal_layer = child(node, "LayerElementNormal")
    uv_layer = child(node, "LayerElementUV")
    normals = value(normal_layer, "Normals").reshape(-1, 3) @ np.linalg.inv(basis)
    normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-10)
    uvs = value(uv_layer, "UV").reshape(-1, 2)
    ni = value(normal_layer, "NormalsIndex")
    ui = value(uv_layer, "UVIndex")
    corners, pos, nor, uv, indices, face = {}, [], [], [], [], []
    slots = value(child(node, "LayerElementMaterial"), "Materials")
    polygon = 0
    for i, index in enumerate(value(node, "PolygonVertexIndex")):
        selected = material_slot is None or slots[polygon] == material_slot
        if index < 0:
            polygon += 1
        if not selected:
            continue
        key = (index if index >= 0 else ~index, ni[i], ui[i])
        if key not in corners:
            corners[key] = len(corners)
            pos.extend(vertices[key[0]].round(5).tolist())
            nor.extend(normals[key[1]].round(5).tolist())
            uv.extend(uvs[key[2]].round(6).tolist())
        face.append(corners[key])
        if index < 0:
            for j in range(1, len(face) - 1):
                indices.extend([face[0], face[j], face[j + 1]])
            face.clear()
    return dict(pos=pos, nor=nor, uv=uv, idx=indices)


def model_matrix(model):
    props = properties(model)
    angles = np.radians(props.get("Lcl Rotation", [0, 0, 0]))
    sx, sy, sz = np.sin(angles)
    cx, cy, cz = np.cos(angles)
    rotation = (np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]) @
                np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]) @
                np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]))
    transform = np.eye(4)
    transform[:3,:3] = rotation @ np.diag(props.get("Lcl Scaling", [1,1,1]))
    transform[:3,3] = props.get("Lcl Translation", [0,0,0])
    return transform


def combine(parts):
    result = dict(pos=[], nor=[], uv=[], idx=[])
    for mesh in parts:
        base = len(result["pos"]) // 3
        result["idx"].extend(i + base for i in mesh["idx"])
        for key in ("pos", "nor", "uv"):
            result[key].extend(mesh[key])
    return result


def main():
    folder = Path("interior-20")
    roots = read_fbx(next((folder / "source").glob("*.fbx")))
    objects = roots["Objects"][2]
    links = [entry[1] for entry in roots["Connections"][2]]
    by_id = {obj[1][0]: obj for obj in objects}
    def linked(parent, kind):
        return next(by_id[src] for _, src, dst, *_ in links
                    if dst == parent[1][0] and by_id[src][0] == kind)
    models = {obj[1][1].split("\0")[0]: obj for obj in objects if obj[0] == "Model"}
    upright = np.eye(3)
    z_up = np.array([[1,0,0],[0,0,1],[0,-1,0]])
    table_basis = np.array([[0,-1,0],[0,0,1],[-1,0,0]])
    pieces = [
        ("sectional", "диван не пропадай", upright, [2.16,.77,1.14]),
        ("diningChair", "node_0.002", upright, [.49,.84,.52]),
        ("diningTable", "Cube.001", table_basis, [2.05,.75,.92]),
        ("coffeeTable", "Cylinder", z_up, [.84,.40,.84]),
        ("livingRug", "Plane.002", z_up, [1.65,1,2.05]),
        ("bed", "node_0.009", upright, [1.8,1.04,1.98]),
    ]
    meshes, textures = {}, {}
    def texture_for(material):
        texture_id = next(src for _, src, dst, *prop in links
                          if dst == material[1][0] and prop == ["DiffuseColor"])
        stem = Path(value(by_id[texture_id], "RelativeFilename").replace("\\", "/")).stem
        texture = next(p for p in folder.rglob("*") if p.is_file() and p.stem == stem)
        key = "interior20_" + str(texture_id)
        if key not in textures:
            with Image.open(texture) as img:
                img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
                output = io.BytesIO()
                img.save(output, "WEBP", quality=86)
            textures[key] = "data:image/webp;base64," + base64.b64encode(output.getvalue()).decode()
        return key

    for name, source, basis, size in pieces:
        model = models[source]
        mesh = export_mesh(linked(model, "Geometry"), basis, size)
        meshes[name] = dict(texture=texture_for(linked(model, "Material")), **mesh)

    def fitted_group(parts, dimensions=None):
        """Apply one shared fit, preserving each member's authored location."""
        points = np.concatenate([value(geo, "Vertices").reshape(-1, 3) @ t[:3,:3].T + t[:3,3]
                                 for geo, t in parts])
        lo, hi = points.min(0), points.max(0)
        origin = np.array([(lo[0]+hi[0])/2, lo[1], (lo[2]+hi[2])/2])
        scale = np.diag(dimensions / (hi-lo) if dimensions is not None
                        else np.full(3, 1/(hi[1]-lo[1])))
        return [(geo, scale @ t[:3,:3], scale @ (t[:3,3]-origin)) for geo, t in parts]

    pot = models["Cylinder.003"]
    upright_pot = np.eye(4)
    upright_pot[:3,:3] = z_up
    branches = [by_id[src] for _,src,dst,*_ in links
                if dst == pot[1][0] and by_id[src][0] == "Model"]
    plant_parts = [(linked(pot, "Geometry"), upright_pot)]
    plant_parts.extend((linked(branch, "Geometry"), upright_pot @ model_matrix(branch))
                       for branch in branches)
    pot_part, *leaves = fitted_group(plant_parts)
    geo, basis, offset = pot_part
    pot_materials = [by_id[src] for _,src,dst,*_ in links
                     if dst == pot[1][0] and by_id[src][0] == "Material"]
    for slot, name in enumerate(("planter", "pottingSoil")):
        meshes[name] = dict(texture=texture_for(pot_materials[slot]),
                            **export_mesh(geo, basis, offset=offset, material_slot=slot))
    meshes["foliage"] = dict(texture=texture_for(linked(branches[0], "Material")), cutout=True,
                             **combine(export_mesh(g, b, offset=o) for g,b,o in leaves))

    # The source glazing is a fixed partition. Fit the frame and pane together
    # as a movable leaf; store glass bounds for the walkthrough's reflection shader.
    frame_models = [models[k] for k in ("Cube.002", "Cube.003", "Cube.005", "Cube.004")]
    *frame, pane = fitted_group([(linked(m, "Geometry"), model_matrix(m)) for m in frame_models],
                                np.array([1, 1, .036]))
    meshes["balconyFrame"] = dict(material="black", **combine(
        export_mesh(g, b, offset=o) for g,b,o in frame))
    glass_geometry, basis, offset = pane
    corners = value(glass_geometry, "Vertices").reshape(-1, 3) @ basis.T + offset
    glass_bounds = [corners.min(0).round(6).tolist(), corners.max(0).round(6).tolist()]

    template = next(child(group, "PropertyTemplate") for group in roots["Definitions"][2]
                    if group[1] == ["NodeAttribute"])
    lights = []
    for name in ("Point", "Point.002"):
        model = models[name]
        p = properties(template) | properties(linked(model, "NodeAttribute"))
        lights.append(dict(position=properties(model)["Lcl Translation"],
                           intensity=p["Intensity"][0], color=p["Color"]))
    bundle = dict(meshes=meshes, textures=textures, lights=lights, glassBounds=glass_bounds)
    Path("interior-20-b.js").write_text("// Generated by import-interior-20.py\nglobalThis.INTERIOR_20 = "
                                        + json.dumps(bundle, separators=(",", ":")) + ";\n", encoding="utf8")


if __name__ == "__main__":
    main()
