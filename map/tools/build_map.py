#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Turn a real OpenStreetMap extract of central Madrid into the data for the
Sol-Austrias course map mockup.

The extract is fetched from the public OSM API for this bounding box:

    -3.7145, 40.4120, -3.6990, 40.4205

That is real map data (ODbL), not a drawing. Buildings, streets, squares,
gardens, trees and fountains keep their real positions; the two lesson venues
keep their real coordinates and get lightly tweaked names in the UI.

Run:
    python3 build_map.py /tmp/sol.osm ../data/map-data.js
"""

import json
import math
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

# The real bbox used for the extract.
MIN_LON, MIN_LAT, MAX_LON, MAX_LAT = -3.7145, 40.4120, -3.6990, 40.4205

# Output canvas. The bbox aspect is ~1.398, so 1700x1240 keeps roughly the
# same proportion with a small paper margin around the streets.
W, H = 1700, 1240
PAD = 34

# Real venues, confirmed in the same OSM extract.
CAFE = {
    "id": "cafe",
    "name": "La Mayorquina",
    "real_name": "La Mallorquina",
    "kind": "cafe",
    "lesson": 1,
    "address": "Puerta del Sol, 8",
    "lat": 40.4166278,
    "lon": -3.7047732,
}
PANADERIA = {
    "id": "panaderia",
    "name": "Museo del Pan Galego",
    "real_name": "Museo del Pan Gallego",
    "kind": "bakery",
    "lesson": 2,
    "address": "Plaza de Herradores",
    "lat": 40.4167940,
    "lon": -3.7086095,
}
START = {"name": "Plaza de Oriente", "lat": 40.4179, "lon": -3.7108}

# Optional discovery spots. These are not lessons: they add a cultural layer to
# the exploration. Real coordinates from the same OSM extract.
DISCOVERIES = [
    {"id": "plaza-mayor", "name": "Plaza Mayor", "lat": 40.41543, "lon": -3.70736},
    {"id": "puerta-del-sol", "name": "Puerta del Sol", "lat": 40.41694, "lon": -3.70339},
    {"id": "mercado-san-miguel", "name": "Mercado de San Miguel", "lat": 40.41538, "lon": -3.70885},
]

# Walkable street classes and how much we avoid them.
WALKABLE = {
    "footway": 1.0, "pedestrian": 1.0, "living_street": 1.0,
    "residential": 1.0, "unclassified": 1.05, "service": 1.10,
    "tertiary": 1.08, "secondary": 1.16, "primary": 1.25,
    "path": 1.15, "steps": 1.9, "corridor": 1.0,
}

# Streets we want to name on the map, with a priority and max labels.
STREETS = [
    ("Calle Mayor", 20, 2, 13),
    ("Calle de Alcalá", 19, 2, 13),
    ("Calle de Bailén", 18, 1, 13),
    ("Carrera de San Jerónimo", 17, 1, 11.5),
    ("Calle del Arenal", 17, 1, 11.5),
    ("Calle de Toledo", 16, 1, 11.5),
    ("Calle de Atocha", 15, 1, 11.5),
    ("Calle Preciados", 14, 1, 10.5),
    ("Calle del Carmen", 13, 1, 10.5),
    ("Calle de la Montera", 13, 1, 10.5),
    ("Gran Vía", 15, 1, 12),
    ("Calle de Fuencarral", 14, 1, 11.5),
    ("Calle de Carretas", 12, 1, 10.5),
    ("Calle de la Cruz", 11, 1, 10.5),
    ("Calle del Prado", 11, 1, 10.5),
    ("Calle de Segovia", 10, 1, 10.5),
    ("Calle de la Cava Baja", 10, 1, 10.5),
    ("Calle del Príncipe", 9, 1, 10),
    ("Calle de Espoz y Mina", 8, 1, 10),
    ("Calle del Sacramento", 8, 1, 10),
    ("Calle de la Almudena", 8, 1, 10),
    ("Calle del Espejo", 7, 1, 9.5),
    ("Calle de Santiago", 7, 1, 9.5),
    ("Calle del Cordón", 7, 1, 9.5),
]

SQUARES = [
    "Plaza Mayor",
    "Puerta del Sol",
    "Plaza de Oriente",
    "Plaza de Isabel II",
    "Plaza del Callao",
]

LANDMARKS = [
    "Palacio Real",
    "Mercado de San Miguel",
    "Casa de la Panadería",
]

# Nudge a few labels away from the game pins and from each other.
LABEL_OFFSETS = {
    "Mercado de San Miguel": (-26, 38),
    "Casa de la Panadería": (34, -18),
    "Plaza Mayor": (0, 42),
    "Puerta del Sol": (30, 42),
    "Plaza de Oriente": (0, 18),
    "Plaza de Isabel II": (24, 16),
    "Palacio Real": (48, 0),
}

# Metro stations we show as small M badges.
METRO = [
    ("Sol", 40.4169380, -3.7033901),
    ("Ópera", 40.4179827, -3.7094148),
    ("Callao", 40.4202937, -3.7059121),
    ("Tirso de Molina", 40.4123608, -3.7045846),
]

# ---------------------------------------------------------------------------
# Geometry helpers


def project(lat, lon, lat0, lon0):
    x = (lon - lon0) * 111320.0 * math.cos(math.radians(lat0))
    y = (lat - lat0) * 110540.0
    return x, y


def clip_segment(p0, p1, box):
    """Liang-Barsky. Returns the clipped segment or None."""
    xmin, ymin, xmax, ymax = box
    x0, y0 = p0
    x1, y1 = p1
    dx = x1 - x0
    dy = y1 - y0
    t0, t1 = 0.0, 1.0
    for p, q in ((-dx, x0 - xmin), (dx, xmax - x0),
                 (-dy, y0 - ymin), (dy, ymax - y0)):
        if abs(p) < 1e-12:
            if q < 0:
                return None
            continue
        r = q / p
        if p < 0:
            if r > t1:
                return None
            if r > t0:
                t0 = r
        else:
            if r < t0:
                return None
            if r < t1:
                t1 = r
    return (x0 + t0 * dx, y0 + t0 * dy), (x0 + t1 * dx, y0 + t1 * dy)


def clip_polygon(points, box):
    """Sutherland-Hodgman against the bbox."""
    xmin, ymin, xmax, ymax = box

    def clip_edge(pts, inside, intersect):
        out = []
        if not pts:
            return out
        prev = pts[-1]
        prev_in = inside(prev)
        for cur in pts:
            cur_in = inside(cur)
            if cur_in:
                if not prev_in:
                    out.append(intersect(prev, cur))
                out.append(cur)
            elif prev_in:
                out.append(intersect(prev, cur))
            prev, prev_in = cur, cur_in
        return out

    def ix_vertical(p, q, x):
        t = (x - p[0]) / (q[0] - p[0]) if q[0] != p[0] else 0
        return (x, p[1] + t * (q[1] - p[1]))

    def ix_horizontal(p, q, y):
        t = (y - p[1]) / (q[1] - p[1]) if q[1] != p[1] else 0
        return (p[0] + t * (q[0] - p[0]), y)

    for inside, intersect in (
        (lambda p: p[0] >= xmin, lambda p, q: ix_vertical(p, q, xmin)),
        (lambda p: p[0] <= xmax, lambda p, q: ix_vertical(p, q, xmax)),
        (lambda p: p[1] >= ymin, lambda p, q: ix_horizontal(p, q, ymin)),
        (lambda p: p[1] <= ymax, lambda p, q: ix_horizontal(p, q, ymax)),
    ):
        points = clip_edge(points, inside, intersect)
        if not points:
            return []
    return points


def dp_simplify(points, tol):
    if len(points) < 3:
        return list(points)
    # iterative Douglas-Peucker
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1:
            continue
        ax, ay = points[a]
        bx, by = points[b]
        dx, dy = bx - ax, by - ay
        den = math.hypot(dx, dy)
        best_i, best_d = -1, tol
        for i in range(a + 1, b):
            px, py = points[i]
            if den < 1e-9:
                d = math.hypot(px - ax, py - ay)
            else:
                d = abs(dy * px - dx * py + bx * ay - by * ax) / den
            if d > best_d:
                best_d, best_i = d, i
        if best_i >= 0:
            keep[best_i] = True
            stack.append((a, best_i))
            stack.append((best_i, b))
    return [p for p, k in zip(points, keep) if k]


def area(points):
    s = 0.0
    for (x1, y1), (x2, y2) in zip(points, points[1:] + points[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) * 0.5


def centroid(points):
    a = 0.0
    cx = cy = 0.0
    for (x1, y1), (x2, y2) in zip(points, points[1:] + points[:1]):
        f = x1 * y2 - x2 * y1
        a += f
        cx += (x1 + x2) * f
        cy += (y1 + y2) * f
    if abs(a) < 1e-9:
        return points[0]
    a *= 0.5
    return cx / (6 * a), cy / (6 * a)


def assemble_rings(way_refs, ways):
    """Join member ways into rings using exact node ids."""
    parts = [list(ways[r]) for r in way_refs if r in ways]
    rings = []
    while parts:
        cur = parts.pop(0)
        changed = True
        while changed:
            changed = False
            for i, s in enumerate(parts):
                if cur[-1] == s[0]:
                    cur += s[1:]
                elif cur[-1] == s[-1]:
                    cur += list(reversed(s[:-1]))
                elif cur[0] == s[-1]:
                    cur = s[:-1] + cur
                elif cur[0] == s[0]:
                    cur = list(reversed(s[1:])) + cur
                else:
                    continue
                parts.pop(i)
                changed = True
                break
        if len(cur) >= 3:
            if cur[0] != cur[-1]:
                cur.append(cur[0])
            rings.append(cur)
    return rings


# ---------------------------------------------------------------------------
# Parse


def main(source, target):
    tree = ET.parse(source)
    root = tree.getroot()

    nodes = {}
    ways = {}
    way_tags = {}
    relations = []

    for el in root:
        if el.tag == "node":
            nodes[el.get("id")] = (float(el.get("lat")), float(el.get("lon")))
        elif el.tag == "way":
            ways[el.get("id")] = [n.get("ref") for n in el.findall("nd")]
            way_tags[el.get("id")] = {t.get("k"): t.get("v") for t in el.findall("tag")}
        elif el.tag == "relation":
            tags = {t.get("k"): t.get("v") for t in el.findall("tag")}
            members = [(m.get("type"), m.get("ref"), m.get("role") or "")
                       for m in el.findall("member")]
            relations.append((el.get("id"), tags, members))

    # Projection: local metres, north up.
    lat0 = (MIN_LAT + MAX_LAT) / 2
    lon0 = (MIN_LON + MAX_LON) / 2
    sw = project(MIN_LAT, MIN_LON, lat0, lon0)
    ne = project(MAX_LAT, MAX_LON, lat0, lon0)
    xmin, ymin = sw
    xmax, ymax = ne
    box = (xmin, ymin, xmax, ymax)
    scale = min((W - 2 * PAD) / (xmax - xmin), (H - 2 * PAD) / (ymax - ymin))
    ox = (W - (xmax - xmin) * scale) / 2
    oy = (H - (ymax - ymin) * scale) / 2

    node_xy = {}
    for nid, (lat, lon) in nodes.items():
        node_xy[nid] = project(lat, lon, lat0, lon0)

    def to_px(p):
        return (round(ox + (p[0] - xmin) * scale, 1),
                round(oy + (ymax - p[1]) * scale, 1))

    def ring_px(refs):
        pts = [node_xy[r] for r in refs if r in node_xy]
        if len(pts) < 3:
            return None
        clipped = clip_polygon(pts, box)
        if len(clipped) < 3 or area(clipped) < 12:
            return None
        simplified = dp_simplify(clipped + [clipped[0]], 0.55)
        if simplified[0] == simplified[-1]:
            simplified = simplified[:-1]
        if len(simplified) < 3:
            return None
        return [to_px(p) for p in simplified]

    def line_px(refs):
        pts = [node_xy[r] for r in refs if r in node_xy]
        if len(pts) < 2:
            return []
        runs, cur = [], []
        for a, b in zip(pts, pts[1:]):
            seg = clip_segment(a, b, box)
            if not seg:
                if len(cur) >= 2:
                    runs.append(cur)
                cur = []
                continue
            p, q = seg
            if cur and abs(cur[-1][0] - p[0]) < 1e-6 and abs(cur[-1][1] - p[1]) < 1e-6:
                cur.append(q)
            else:
                if len(cur) >= 2:
                    runs.append(cur)
                cur = [p, q]
        if len(cur) >= 2:
            runs.append(cur)
        out = []
        for r in runs:
            s = dp_simplify(r, 0.7)
            if len(s) >= 2:
                out.append([to_px(p) for p in s])
        return out

    # Index relations.
    rel_outer = {}
    rel_inner = {}
    rel_tags = {}
    consumed_ways = set()
    for rid, tags, members in relations:
        outers = [ref for typ, ref, role in members
                  if typ == "way" and role in ("outer", "")]
        inners = [ref for typ, ref, role in members if typ == "way" and role == "inner"]
        rel_outer[rid] = outers
        rel_inner[rid] = inners
        rel_tags[rid] = tags

    # -----------------------------------------------------------------------
    # Buildings

    buildings = []
    building_landmarks = []
    relation_buildings = []

    building_kinds = {"church", "cathedral", "chapel", "palace", "castle",
                      "public", "civic", "government", "theatre", "museum",
                      "hotel", "commercial", "retail", "school", "university",
                      "apartments", "yes", "house", "residential", "office",
                      "industrial", "warehouse", "roof", "garage", "garages",
                      "train_station", "transportation", "bridge", "ruins"}

    # relation buildings
    for rid, tags in rel_tags.items():
        if tags.get("building") not in building_kinds and not (
                tags.get("historic") in ("palace", "castle", "manor", "monastery")
                and tags.get("building")):
            continue
        rings = assemble_rings(rel_outer[rid], ways)
        for refs in rings:
            poly = ring_px(refs)
            if not poly:
                continue
            consumed_ways.update(rel_outer[rid])
            b = {"p": poly, "k": 0}
            name = tags.get("name")
            if name:
                b["n"] = name
            relation_buildings.append(b)
            if tags.get("building") in ("church", "cathedral", "palace", "public",
                                        "government", "civic", "theatre", "museum") or name:
                building_landmarks.append((name or "", b))

    # way buildings
    for wid, refs in ways.items():
        tags = way_tags.get(wid, {})
        bt = tags.get("building")
        if not bt or bt == "no" or wid in consumed_ways:
            continue
        if bt == "construction":
            continue
        if len(refs) < 4:
            continue
        poly = ring_px(refs)
        if not poly:
            continue
        b = {"p": poly, "k": 0}
        name = tags.get("name")
        if name:
            b["n"] = name
        buildings.append(b)
        if bt in ("church", "cathedral", "palace", "public", "government",
                  "civic", "theatre", "museum") or (
                tags.get("historic") in ("palace", "castle", "manor")):
            building_landmarks.append((name or "", b))

    # Mark curated building landmarks (Palacio Real etc.) for a darker tone.
    def name_match(name, wanted):
        return name == wanted or name.startswith(wanted)

    landmark_names = set(LANDMARKS)
    for name, b in building_landmarks:
        if any(name_match(name, lm) for lm in landmark_names):
            b["k"] = 2
        elif b.get("n"):
            b["k"] = 1

    all_buildings = buildings + relation_buildings

    # Every named building can carry a small landmark label; only the names in
    # LANDMARKS are actually written, but keeping the list complete makes the
    # lookup resilient to OSM tag changes.
    for b in all_buildings:
        if b.get("n") and not any(b is x[1] for x in building_landmarks):
            building_landmarks.append((b["n"], b))

    # -----------------------------------------------------------------------
    # Areas: squares, gardens, water.

    areas = []
    area_names = []

    def area_kind(tags):
        if tags.get("place") in ("square", "plaza"):
            return "square"
        if tags.get("natural") == "water":
            return "water"
        if tags.get("leisure") in ("park", "garden", "playground"):
            return "park"
        if tags.get("landuse") in ("grass", "forest", "meadow"):
            return "grass"
        if tags.get("amenity") == "marketplace":
            return "market"
        return None

    # relation areas
    for rid, tags in rel_tags.items():
        kind = area_kind(tags)
        if not kind:
            continue
        rings = assemble_rings(rel_outer[rid], ways)
        for refs in rings:
            poly = ring_px(refs)
            if not poly:
                continue
            consumed_ways.update(rel_outer[rid])
            a = {"p": poly, "k": kind}
            name = tags.get("name")
            if name:
                a["n"] = name
                area_names.append((name, poly))
            areas.append(a)

    # way areas
    for wid, refs in ways.items():
        if wid in consumed_ways:
            continue
        tags = way_tags.get(wid, {})
        kind = area_kind(tags)
        if not kind:
            continue
        poly = ring_px(refs)
        if not poly:
            continue
        a = {"p": poly, "k": kind}
        name = tags.get("name")
        if name:
            a["n"] = name
            area_names.append((name, poly))
        areas.append(a)

    # -----------------------------------------------------------------------
    # Roads

    roads = []
    labels = []
    for wid, refs in ways.items():
        tags = way_tags.get(wid, {})
        hw = tags.get("highway")
        if not hw:
            continue
        if hw in ("construction", "proposed", "elevator", "platform", "bus_stop"):
            continue
        if hw == "pedestrian" and tags.get("area") == "yes":
            continue
        if hw not in ("primary", "secondary", "tertiary", "residential",
                      "unclassified", "living_street", "service", "pedestrian",
                      "footway", "path", "steps", "cycleway", "track", "corridor"):
            continue
        for line in line_px(refs):
            roads.append({"p": line, "k": hw, "n": tags.get("name", "")})

    # -----------------------------------------------------------------------
    # Trees, fountains, metro.

    trees = []
    for el in root:
        if el.tag != "node":
            continue
        tags = {t.get("k"): t.get("v") for t in el.findall("tag")}
        if tags.get("natural") == "tree":
            x, y = node_xy[el.get("id")]
            if xmin <= x <= xmax and ymin <= y <= ymax:
                trees.append(to_px((x, y)))

    fountains = []
    for el in root:
        if el.tag != "node":
            continue
        tags = {t.get("k"): t.get("v") for t in el.findall("tag")}
        if tags.get("amenity") == "fountain":
            x, y = node_xy[el.get("id")]
            if xmin <= x <= xmax and ymin <= y <= ymax:
                fountains.append(to_px((x, y)))

    metro = []
    for name, lat, lon in METRO:
        p = project(lat, lon, lat0, lon0)
        if xmin <= p[0] <= xmax and ymin <= p[1] <= ymax:
            metro.append({"x": to_px(p)[0], "y": to_px(p)[1], "n": name})

    # -----------------------------------------------------------------------
    # Walkable graph.

    gnode = {}
    edges = {}
    margin = 60.0

    def add_node(nid):
        if nid in gnode:
            return gnode[nid]
        x, y = node_xy[nid]
        if not (xmin - margin <= x <= xmax + margin and ymin - margin <= y <= ymax + margin):
            return None
        idx = len(gnode)
        gnode[nid] = (idx, x, y)
        return idx

    for wid, refs in ways.items():
        tags = way_tags.get(wid, {})
        hw = tags.get("highway")
        if hw not in WALKABLE:
            continue
        penalty = WALKABLE[hw]
        prev = None
        for nid in refs:
            idx = add_node(nid)
            if idx is None:
                prev = None
                continue
            if prev is not None:
                a, ax, ay = prev
                b, bx, by = gnode[nid]
                d = math.hypot(ax - bx, ay - by)
                if 0.1 < d < 800:
                    key = (a, b) if a < b else (b, a)
                    cost = d * penalty
                    if key not in edges or cost < edges[key]:
                        edges[key] = cost
            prev = gnode[nid]

    g_nodes = []
    for nid, (idx, x, y) in gnode.items():
        g_nodes.append((idx, to_px((x, y))[0], to_px((x, y))[1]))
    g_nodes.sort()
    graph_nodes = [[round(x, 1), round(y, 1)] for _, x, y in g_nodes]
    graph_edges = [[a, b, round(c, 2)] for (a, b), c in edges.items()]

    # Connectivity check.
    adj = defaultdict(list)
    for a, b, c in graph_edges:
        adj[a].append(b)
        adj[b].append(a)
    seen = set()
    comps = []
    for i in range(len(graph_nodes)):
        if i in seen:
            continue
        stack = [i]
        seen.add(i)
        comp = []
        while stack:
            v = stack.pop()
            comp.append(v)
            for w in adj[v]:
                if w not in seen:
                    seen.add(w)
                    stack.append(w)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    print(f"graph: {len(graph_nodes)} nodes, {len(graph_edges)} edges, "
          f"{len(comps)} components, largest {len(comps[0]) if comps else 0}")

    def snap(lat, lon):
        x, y = project(lat, lon, lat0, lon0)
        best = min(range(len(graph_nodes)),
                   key=lambda i: (graph_nodes[i][0] - ox - (x - xmin) * scale) ** 2 +
                                 (graph_nodes[i][1] - oy - (ymax - y) * scale) ** 2)
        px, py = graph_nodes[best]
        sx, sy = ox + (x - xmin) * scale, oy + (ymax - y) * scale
        dist = math.hypot(px - sx, py - sy)
        return best, (sx, sy), dist

    start_node, start_px, start_dist = snap(START["lat"], START["lon"])
    cafe_node, cafe_px, cafe_dist = snap(CAFE["lat"], CAFE["lon"])
    pan_node, pan_px, pan_dist = snap(PANADERIA["lat"], PANADERIA["lon"])
    print(f"snap start {start_dist:.1f}px, cafe {cafe_dist:.1f}px, pan {pan_dist:.1f}px")

    discoveries = []
    for d in DISCOVERIES:
        node, px, dist = snap(d["lat"], d["lon"])
        discoveries.append({
            "id": d["id"], "name": d["name"],
            "x": round(px[0], 1), "y": round(px[1], 1), "node": node,
        })
        print(f"snap discovery {d['id']} {dist:.1f}px")

    # -----------------------------------------------------------------------
    # Labels.

    # Gather label candidates per street name.
    candidates = defaultdict(list)
    for wid, refs in ways.items():
        tags = way_tags.get(wid, {})
        hw = tags.get("highway")
        name = tags.get("name")
        if not hw or not name or hw in ("footway", "steps", "path", "cycleway"):
            continue
        for line in line_px(refs):
            for (x1, y1), (x2, y2) in zip(line, line[1:]):
                d = math.hypot(x2 - x1, y2 - y1)
                if d < 55:
                    continue
                ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
                if ang > 90:
                    ang -= 180
                if ang < -90:
                    ang += 180
                if abs(ang) > 82:
                    continue
                mx, my = (x1 + x2) / 2, (y1 + y2) / 2
                if not (PAD + 20 < mx < W - PAD - 20 and PAD + 20 < my < H - PAD - 20):
                    continue
                # Prefer the middle of the canvas, but keep long segments.
                centrality = 1 - min(1, math.hypot(mx - W / 2, my - H / 2) / (W * 0.55))
                candidates[name].append((d * (0.6 + 0.7 * centrality), mx, my, ang, d))

    street_labels = []
    for name, priority, max_n, size in STREETS:
        cs = sorted(candidates.get(name, []), key=lambda c: -c[0])
        added = 0
        for score, mx, my, ang, d in cs:
            if added >= max_n:
                break
            if any(math.hypot(mx - l["x"], my - l["y"]) < 58 for l in street_labels):
                continue
            if any(math.hypot(mx - q[0], my - q[1]) < 82 for q in (cafe_px, pan_px, start_px)):
                continue
            street_labels.append({"x": round(mx, 1), "y": round(my, 1),
                                  "a": round(ang, 1), "t": name, "s": size,
                                  "k": "street"})
            added += 1

    # Square and landmark labels from real geometry.
    square_labels = []
    for name, poly in area_names:
        if name not in SQUARES:
            continue
        cx, cy = centroid(poly)
        ox, oy = LABEL_OFFSETS.get(name, (0, 0))
        cx += ox
        cy += oy
        if any(math.hypot(cx - l["x"], cy - l["y"]) < 80 for l in square_labels):
            continue
        square_labels.append({"x": round(cx, 1), "y": round(cy, 1),
                              "a": 0, "t": name, "s": 17, "k": "square"})

    landmark_labels = []
    for name, b in building_landmarks:
        if name not in LANDMARKS:
            continue
        poly = b["p"]
        cx, cy = centroid(poly)
        ox, oy = LABEL_OFFSETS.get(name, (0, 0))
        cx += ox
        cy += oy
        if not (PAD + 30 < cx < W - PAD - 30 and PAD + 30 < cy < H - PAD - 30):
            continue
        if any(math.hypot(cx - l["x"], cy - l["y"]) < 55 for l in landmark_labels):
            continue
        landmark_labels.append({"x": round(cx, 1), "y": round(cy, 1),
                                "a": 0, "t": name, "s": 13, "k": "landmark"})

    # Curated offset for label collisions and the game markers.
    labels = square_labels + landmark_labels + street_labels

    # -----------------------------------------------------------------------
    # POIs and output.

    def poi(d, node, px):
        return {
            "id": d["id"], "name": d["name"], "realName": d["real_name"],
            "kind": d["kind"], "lesson": d["lesson"], "address": d["address"],
            "x": round(px[0], 1), "y": round(px[1], 1), "node": node,
        }

    data = {
        "meta": {
            "w": W, "h": H,
            "bbox": [MIN_LON, MIN_LAT, MAX_LON, MAX_LAT],
            "center": [W / 2, H / 2],
            "scale": round(scale, 4),
            "source": "OpenStreetMap contributors",
            "license": "ODbL 1.0",
            "extract": "2026-12-04",
        },
        "buildings": all_buildings,
        "areas": areas,
        "roads": roads,
        "labels": labels,
        "trees": trees,
        "fountains": fountains,
        "metro": metro,
        "start": {"name": START["name"], "x": round(start_px[0], 1),
                  "y": round(start_px[1], 1), "node": start_node},
        "pois": [poi(CAFE, cafe_node, cafe_px), poi(PANADERIA, pan_node, pan_px)],
        "discoveries": discoveries,
        "graph": {"nodes": graph_nodes, "edges": graph_edges},
    }

    with open(target, "w", encoding="utf-8") as f:
        f.write("/* Real OpenStreetMap data for central Madrid, rendered for the\n")
        f.write("   Español Simple course-map mockup. (c) OpenStreetMap contributors, ODbL 1.0.\n")
        f.write("   Generated by tools/build_map.py; do not hand-edit. */\n")
        f.write("window.MADRID_MAP = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    print(f"buildings {len(all_buildings)} | areas {len(areas)} | roads {len(roads)} | "
          f"trees {len(trees)} | labels {len(labels)} | fountains {len(fountains)}")
    print(f"wrote {target}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1], sys.argv[2])
