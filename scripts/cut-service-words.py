"""Corta en piezas los verbos de «Servicios» y guarda src/data/service-words.json.

Solo hace falta si cambia un verbo o la letra de los titulares:
    pip install fonttools brotli uharfbuzz shapely numpy
    python3 scripts/cut-service-words.py [lamina.svg]

Cada letra se parte cortando sus trazos, nunca a lo largo, con dos direcciones perpendiculares para todos los verbos: así parecen piezas
de un montaje y no algo roto. Todos los verbos tienen las mismas piezas, para que las de uno puedan convertirse en las de otro.
Con la misma semilla sale siempre lo mismo.
"""
import io, json, math, random, sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from shapely.affinity import translate
from shapely.geometry import LineString, Polygon
from shapely.ops import polygonize, unary_union

RAIZ = Path(__file__).resolve().parent.parent
LETRA = RAIZ / "src/assets/fonts/inter-display-600.woff2"
SALIDA = RAIZ / "src/data/service-words.json"
VERBOS = ["Detectar", "Resolver", "Rentabilizar", "Convertir", "Vender", "Formar", "Escalar"]
PIEZAS = 26  # por verbo; es N en src/lib/word-pieces.ts
ANGULOS = [64, -26]
ESPACIO = -0.048  # entre letras, en cuerpos; el mismo de .ab-piece-word
HUECO = 17  # lo menos que se separan dos letras, en milésimas de cuerpo
SEMILLA = 3

fuente = TTFont(LETRA)
fuente.flavor = None
plana = io.BytesIO()
fuente.save(plana)
glifos, cuerpo, nombres = fuente.getGlyphSet(), fuente["head"].unitsPerEm, fuente.getGlyphOrder()
trazador = hb.Font(hb.Face(plana.getvalue()))


def curva(puntos, pasos):
    t = np.linspace(0, 1, pasos + 1)[1:, None]
    p = [np.array(q, float) for q in puntos]
    if len(p) == 4:
        return ((1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t**3 * p[3]).tolist()
    return ((1 - t) ** 2 * p[0] + 2 * (1 - t) * t * p[1] + t * t * p[2]).tolist()


def contornos(glifo):
    pluma = DecomposingRecordingPen(glifos)
    glifos[glifo].draw(pluma)
    salen, c = [], []
    for orden, a in pluma.value:
        if orden == "moveTo":
            c = [list(a[0])]
        elif orden == "lineTo":
            c.append(list(a[0]))
        elif orden == "curveTo":
            c += curva([c[-1], *a], 18)
        elif orden == "qCurveTo":
            desde = c[-1]
            for i, q in enumerate(a[:-1]):
                hasta = a[-1] if i == len(a) - 2 else [(q[0] + a[i + 1][0]) / 2, (q[1] + a[i + 1][1]) / 2]
                c += curva([desde, q, hasta], 12)
                desde = hasta
        elif len(c) > 2:
            salen.append(c)
    return salen


def letras(verbo):
    """Cada letra del verbo en su sitio, en milésimas de cuerpo"""
    texto = hb.Buffer()
    texto.add_str(verbo)
    texto.guess_segment_properties()
    hb.shape(trazador, texto, {"kern": True})
    x, salen, corre = 0, [], 0
    for info, sitio in zip(texto.glyph_infos, texto.glyph_positions):
        # la letra trae trazos que se pisan: lo de fuera se suma y los huecos, que giran al revés, se restan
        lleno, hueco = [], []
        for c in contornos(nombres[info.codepoint]):
            p = Polygon([((u + x + sitio.x_offset) * 1000 / cuerpo, (v + sitio.y_offset) * 1000 / cuerpo) for u, v in c])
            (hueco if p.exterior.is_ccw else lleno).append(p.buffer(0))
        forma = unary_union(lleno)
        if hueco:
            forma = forma.difference(unary_union(hueco))
        forma = translate(forma, corre)
        while salen and (salen[-1].intersects(forma) or salen[-1].distance(forma) < HUECO):
            forma = translate(forma, 2)
            corre += 2
        salen.append(forma)
        x += sitio.x_advance + ESPACIO * cuerpo
    return salen


def cortes_posibles(letra):
    """Los segmentos que cruzan un trazo de lado a lado"""
    a, b, c, d = letra.bounds
    cx, cy, r, salen = (a + c) / 2, (b + d) / 2, math.hypot(c - a, d - b), []
    for angulo in ANGULOS:
        ux, uy = math.cos(math.radians(angulo)), math.sin(math.radians(angulo))
        for o in np.arange(-r / 2, r / 2, 11):
            x, y = cx - uy * o, cy + ux * o
            corte = LineString([(x - ux * r, y - uy * r), (x + ux * r, y + uy * r)]).intersection(letra)
            salen += [s for s in getattr(corte, "geoms", [corte]) if s.geom_type == "LineString" and 70 < s.length < 235]
    return salen


def partir(letra, cortes):
    largos = []
    for s in cortes:
        (x0, y0), (x1, y1) = s.coords[0], s.coords[-1]
        dx, dy = (x1 - x0) / s.length * 0.05, (y1 - y0) / s.length * 0.05
        largos.append(LineString([(x0 - dx, y0 - dy), (x1 + dx, y1 + dy)]))
    return [q for q in polygonize(unary_union([letra.boundary, *largos])) if q.representative_point().within(letra)]


def nota(piezas, cortes, meta):
    """Cuanto más baja, mejor: piezas parecidas de tamaño, sin puntas afiladas, y cortes cortos y repartidos"""
    areas = [q.area for q in piezas]
    e = 6.6 * max(0, 0.34 - min(areas) / meta) + 1.1 * np.std(areas) / (sum(areas) / len(areas))
    e += sum(max(0, s.length - 150) / 90 for s in cortes) * 0.35
    medios = [s.interpolate(0.5, True) for s in cortes]
    e += sum(max(0, 1 - medios[i].distance(medios[j]) / 150) * 1.1 for i in range(len(medios)) for j in range(i))
    for q in piezas:
        p = np.array(q.simplify(6).exterior.coords)[:-1]
        u, v = np.roll(p, 1, 0) - p, np.roll(p, -1, 0) - p
        largo = np.maximum(1e-6, np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1))
        afilado = np.degrees(np.arccos(np.clip((u * v).sum(1) / largo, -1, 1))).min()
        e += max(0, 38 - afilado) / 38 * 1.2
    return e


def mejores(letra, n, dado, veces=2600):
    """Las mejores maneras, distintas entre sí, de dejar la letra en n piezas"""
    base = len(getattr(letra, "geoms", [letra]))
    if n <= base:
        return [list(getattr(letra, "geoms", [letra]))]
    posibles, meta, salen = cortes_posibles(letra), letra.area / n, []
    con_hueco = letra.geom_type == "Polygon" and len(letra.interiors) > 0
    for _ in range(veces):
        cortes = dado.sample(posibles, min(dado.randint(max(1, n - base), n - base + 2), len(posibles)))
        if any(a.crosses(b) or a.distance(b) < 24 for i, a in enumerate(cortes) for b in cortes[:i]):
            continue
        piezas = partir(letra, cortes)
        if len(piezas) == n and len(cortes) <= n - base + con_hueco:
            salen.append((nota(piezas, cortes, meta), piezas))
    salen.sort(key=lambda s: s[0])
    buenas = []
    for _, piezas in salen:
        centros = np.array(sorted((q.centroid.x, q.centroid.y) for q in piezas))
        if all(np.abs(centros - otros).max() > 40 for _, otros in buenas):
            buenas.append((piezas, centros))
        if len(buenas) == 4:
            break
    return [b[0] for b in buenas]


def anillo(borde, hueco):
    """En cuartos de milésima, cada punto respecto al anterior; lo de fuera, contra el reloj, y los huecos, al revés"""
    c = [(round(x * 4), round(y * 4)) for x, y in borde.coords[:-1]]
    c = [p for j, p in enumerate(c) if p != c[j - 1]]
    area = sum(c[j - 1][0] * c[j][1] - c[j][0] * c[j - 1][1] for j in range(len(c)))
    if (area < 0) != hueco:
        c.reverse()
    return [*c[0], *(n for j in range(1, len(c)) for n in (c[j][0] - c[j - 1][0], c[j][1] - c[j - 1][1]))]


dado, usados, datos = random.Random(SEMILLA), defaultdict(int), {}
for verbo in VERBOS:
    formas = letras(verbo)
    cuantas = [len(getattr(f, "geoms", [f])) for f in formas]
    while sum(cuantas) < PIEZAS:  # las letras grandes, en más piezas
        cuantas[max(range(len(formas)), key=lambda i: formas[i].area ** 0.85 / (cuantas[i] + 0.35))] += 1
    izquierda, piezas = min(f.bounds[0] for f in formas), []
    for letra, forma, n in zip(verbo, formas, cuantas):
        x = forma.bounds[0]
        maneras = mejores(translate(forma, -x), n, dado)
        piezas += [translate(q, x - izquierda) for q in maneras[usados[letra, n] % len(maneras)]]
        usados[letra, n] += 1
    assert len(piezas) == PIEZAS, verbo
    piezas = [q.simplify(0.32) for q in sorted(piezas, key=lambda q: q.centroid.x)]
    datos[verbo] = {
        "w": round(max(f.bounds[2] for f in formas) - izquierda),
        "b": round(izquierda),
        "p": [[anillo(q.exterior, False), *(anillo(h, True) for h in q.interiors)] for q in piezas],
    }
    print(verbo, cuantas)

SALIDA.write_text(json.dumps(datos, separators=(",", ":"), ensure_ascii=False))
print(SALIDA.relative_to(RAIZ), SALIDA.stat().st_size, "bytes")

if len(sys.argv) > 1:  # para verlos
    filas = []
    for i, verbo in enumerate(VERBOS):
        trazos = []
        for pieza in datos[verbo]["p"]:
            d = ""
            for a in pieza:
                x = y = 0
                for j in range(0, len(a), 2):
                    x, y = x + a[j], y + a[j + 1]
                    d += f"{'L' if j else 'M'}{x / 4} {-y / 4}"
                d += "Z"
            trazos.append(f'<path d="{d}"/>')
        filas.append(f'<g transform="translate(60 {i * 860 + 800})">{"".join(trazos)}</g>')
    Path(sys.argv[1]).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4900 {len(VERBOS) * 860 + 60}" fill="#111" stroke="#f90" stroke-width="5" fill-rule="evenodd">{"".join(filas)}</svg>')
