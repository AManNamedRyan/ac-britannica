# Western Front, 1914-1917, with the American Colonies' part in it (AC World).
# Draws western-front-ac-1914-1917.png from Natural Earth 10m data (public domain):
#   /tmp/ne/ne_10m_admin_0_countries, /tmp/ne/ne_10m_admin_1_states_provinces,
#   /tmp/ne_extra/ne_10m_rivers_lake_centerlines, ne_10m_rivers_europe (naturalearth.s3.amazonaws.com).
# Front line, sectors and arrows are hand-digitised approximations (lon, lat) below.
import geopandas as gpd, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib.patches import FancyArrowPatch, Patch, Rectangle
from matplotlib.lines import Line2D
import cartopy.crs as ccrs
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union
from shapely import affinity

OUT = '/home/claude/mapwork/ww1/western-front-ac-1914-1917.png'
plt.rcParams['font.family'] = 'DejaVu Sans'

W = gpd.read_file('/tmp/ne/ne_10m_admin_0_countries/ne_10m_admin_0_countries.shp')
A1 = gpd.read_file('/tmp/ne/ne_10m_admin_1_states_provinces/ne_10m_admin_1_states_provinces.shp')
R1 = gpd.read_file('/tmp/ne_extra/ne_10m_rivers_lake_centerlines/ne_10m_rivers_lake_centerlines.shp')
R2 = gpd.read_file('/tmp/ne_extra/ne_10m_rivers_europe/ne_10m_rivers_europe.shp')
pc = ccrs.PlateCarree()

# ---------- colours (house locator style: grey land, pale blue sea, AC dark green) ----------
SEA = '#dce8f3'; ALLIED = '#ece8dc'; GERMANY = '#cfc6b6'; NEUTRAL = '#e2e2e2'; OTHER = '#d9d9d9'
BORDER = '#7d7d7d'; AC = '#2f6b3a'; AC_LIGHT = '#8cc47f'; FRONT = '#b2182b'; INDIAN = '#d08c2a'
RIVER = '#9dbad6'; TEXT = '#222222'

# ---------- 1914 borders ----------
def geom(codes):
    return unary_union(W[W.ADM0_A3.isin(codes)].geometry.values)
fra_mod = geom(['FRA']).intersection(box(-6, 41, 10, 52))          # metropolitan France only
reichsland = unary_union(A1[A1.name.isin(['Moselle', 'Bas-Rhin', 'Haute-Rhin'])
                            & (A1.adm0_a3 == 'FRA')].geometry.values)
# Eupen-Malmedy-St Vith (German until 1920): Belgian land east of an approximate pre-1920 line
east_cantons = Polygon([(5.975, 50.78), (5.985, 50.60), (5.97, 50.45), (6.00, 50.33), (6.03, 50.18),
                        (6.10, 50.11), (6.6, 50.1), (6.6, 50.8)])
bel_mod = geom(['BEL'])
france = fra_mod.difference(reichsland)
belgium = bel_mod.difference(east_cantons)
germany = unary_union([geom(['DEU']), reichsland, bel_mod.intersection(east_cantons)])
lux = geom(['LUX']); nld = geom(['NLD']); che = geom(['CHE']); gbr = geom(['GBR'])
others = geom(['AUT', 'ITA', 'LIE', 'DNK', 'CZE'])

# ---------- front line, 1915-16 (north to south) ----------
FRONT_PTS = [
    (2.735, 51.158), (2.76, 51.13), (2.80, 51.09), (2.845, 51.05), (2.855, 51.02), (2.865, 50.97),
    (2.87, 50.92), (2.865, 50.895),                      # Yser, Dixmude, Steenstrate, Boesinghe
    (2.895, 50.885), (2.925, 50.872), (2.95, 50.848), (2.955, 50.835), (2.93, 50.82),  # Ypres salient
    (2.89, 50.808), (2.862, 50.79), (2.858, 50.765), (2.885, 50.738), (2.91, 50.72),   # St Eloi-Messines-Ploegsteert
    (2.935, 50.69), (2.90, 50.65), (2.835, 50.62), (2.80, 50.585), (2.77, 50.55),      # Armentieres-Neuve Chapelle-Festubert
    (2.755, 50.525), (2.78, 50.49), (2.80, 50.46), (2.79, 50.44), (2.745, 50.395),     # Givenchy-Loos-Souchez
    (2.76, 50.355), (2.79, 50.33), (2.80, 50.295), (2.78, 50.255), (2.72, 50.22),      # Vimy-Arras
    (2.68, 50.205), (2.66, 50.18), (2.635, 50.145), (2.645, 50.11), (2.65, 50.085),    # Ransart-Gommecourt-Serre
    (2.665, 50.06), (2.675, 50.045), (2.685, 50.028), (2.695, 50.012),                  # Beaumont-Hamel-Thiepval-La Boisselle
    (2.71, 49.997), (2.735, 49.982), (2.765, 49.988), (2.79, 49.975), (2.81, 49.965),  # Fricourt-Mametz-Montauban-Maricourt
    (2.82, 49.95), (2.80, 49.91), (2.775, 49.86), (2.76, 49.82), (2.745, 49.77),       # Curlu-Dompierre-Chaulnes
    (2.75, 49.70), (2.78, 49.64), (2.83, 49.575), (2.91, 49.515), (2.99, 49.48),       # Roye-Lassigny-Ribecourt
    (3.11, 49.44), (3.18, 49.425), (3.30, 49.405), (3.40, 49.405), (3.52, 49.415),     # Vingre-Soissons-Vailly
    (3.65, 49.425), (3.78, 49.44), (3.90, 49.405), (3.96, 49.34), (4.02, 49.30),       # Chemin des Dames-Berry-au-Bac
    (4.07, 49.275), (4.13, 49.225), (4.28, 49.19), (4.43, 49.195), (4.53, 49.185),     # Reims-La Pompelle-Auberive
    (4.64, 49.215), (4.76, 49.19), (4.88, 49.18), (4.97, 49.20), (5.06, 49.205),       # Tahure-Massiges-Argonne-Vauquois
    (5.15, 49.21), (5.23, 49.245), (5.29, 49.285), (5.34, 49.285), (5.40, 49.265),     # Avocourt-Forges-Brabant
    (5.48, 49.245), (5.56, 49.18), (5.60, 49.10), (5.585, 49.065), (5.565, 49.02),     # Ornes-Woevre-Les Eparges
    (5.535, 48.96), (5.50, 48.905), (5.53, 48.875), (5.58, 48.868), (5.62, 48.86),     # St-Mihiel salient
    (5.73, 48.868), (5.79, 48.866), (5.85, 48.88), (5.90, 48.895), (5.97, 48.91),      # Seicheprey-Flirey-Limey
    (6.03, 48.915), (6.08, 48.925), (6.16, 48.91), (6.23, 48.89), (6.28, 48.86),       # Bois-le-Pretre-Moselle-Nomeny
    (6.35, 48.79), (6.47, 48.74), (6.53, 48.72), (6.63, 48.68), (6.73, 48.62),         # Seille-Arracourt-Parroy-Leintrey
    (6.80, 48.57), (6.89, 48.50), (6.95, 48.45), (7.01, 48.43), (7.03, 48.34),         # Badonviller-Chapelotte-Ban-de-Sapt
    (7.06, 48.27), (7.09, 48.23), (7.10, 48.17), (7.16, 48.08), (7.08, 48.01),         # Ste-Marie-Bonhomme-Lingekopf-Metzeral
    (7.11, 47.93), (7.16, 47.86), (7.15, 47.80), (7.16, 47.73), (7.17, 47.68),         # Hartmannswillerkopf-Thann-Burnhaupt
    (7.15, 47.63), (7.18, 47.54), (7.165, 47.497)]                                      # Dannemarie-Seppois-Swiss frontier
front_ll = LineString(FRONT_PTS)

def seg(a, b):
    """part of the front between two (lon, lat) points"""
    from shapely.ops import substring
    da, db = front_ll.project(Point(a)), front_ll.project(Point(b))
    return substring(front_ll, min(da, db), max(da, db))

# ---------- projection ----------
proj = ccrs.LambertConformal(central_longitude=4.6, central_latitude=49.3, standard_parallels=(47.5, 51.0))
def toP(g):
    return proj.project_geometry(g, pc)

# occupied territory: land east of the front
east_side = Polygon(FRONT_PTS + [(7.165, 47.3), (10.5, 47.3), (10.5, 52.5), (2.6, 52.5), (2.6, 51.4)])
german_held = unary_union([france, belgium, lux]).intersection(east_side)
allied_held_de = germany.intersection(box(6.5, 47.3, 7.4, 48.6)).difference(east_side)

# ---------- figure ----------
EXT = [0.55, 8.75, 47.15, 51.75]
fig = plt.figure(figsize=(16, 13.6), dpi=100)
ax = fig.add_axes([0, 0, 1, 1], projection=proj)
ax.set_extent(EXT, crs=pc)
ax.set_facecolor(SEA)
ax.spines['geo'].set_edgecolor('#8a9aab'); ax.spines['geo'].set_linewidth(1.2)

def fill(g, fc, ec=BORDER, lw=0.8, z=1, **kw):
    ax.add_geometries([g], pc, facecolor=fc, edgecolor=ec, linewidth=lw, zorder=z, **kw)

fill(others, OTHER); fill(gbr, ALLIED)
fill(nld, NEUTRAL); fill(che, NEUTRAL); fill(lux, NEUTRAL)
fill(france, ALLIED); fill(belgium, ALLIED); fill(germany, GERMANY)
# occupied / held territory hatch
ax.add_geometries([german_held], pc, facecolor='none', edgecolor='#9a8f7d', hatch='////', linewidth=0, zorder=2)
ax.add_geometries([allied_held_de], pc, facecolor='none', edgecolor='#a8a293', hatch='\\\\\\\\', linewidth=0, zorder=2)
# redraw borders on top, 1871 frontier heavier
for g in [france, belgium, germany, lux, nld, che]:
    ax.add_geometries([g], pc, facecolor='none', edgecolor=BORDER, linewidth=1.0, zorder=3)

# rivers
view = box(EXT[0] - 1, EXT[2] - 1, EXT[1] + 1, EXT[3] + 1)
for R in (R1, R2):
    r = R[R.intersects(view)]
    ax.add_geometries(r.geometry, pc, facecolor='none', edgecolor=RIVER, linewidth=1.1, zorder=2.5)
# rivers missing from Natural Earth at this scale, hand-traced (approximate)
EXTRA_RIVERS = {
    'Seille': [(6.78, 48.79), (6.62, 48.79), (6.53, 48.78), (6.43, 48.81), (6.33, 48.84), (6.24, 48.88),
               (6.18, 48.93), (6.15, 48.99), (6.17, 49.06), (6.18, 49.115)],
    'Aisne': [(5.00, 48.97), (4.93, 49.10), (4.85, 49.25), (4.73, 49.39), (4.55, 49.47), (4.37, 49.51),
              (4.15, 49.47), (3.93, 49.41), (3.76, 49.40), (3.60, 49.40), (3.45, 49.39), (3.32, 49.385),
              (3.12, 49.39), (2.95, 49.41), (2.83, 49.425)],
    'Oise': [(4.15, 49.93), (3.90, 49.89), (3.63, 49.90), (3.45, 49.78), (3.36, 49.66), (3.22, 49.61),
             (3.00, 49.575), (2.89, 49.50), (2.83, 49.425), (2.62, 49.30), (2.48, 49.26), (2.30, 49.15),
             (2.08, 48.99)],
    'Yser': [(2.38, 50.86), (2.55, 50.92), (2.72, 50.95), (2.85, 51.02), (2.79, 51.09), (2.73, 51.15)],
    'Ancre': [(2.73, 50.11), (2.66, 50.07), (2.66, 50.00), (2.64, 49.97), (2.58, 49.91)],
}
for pts in EXTRA_RIVERS.values():
    ax.add_geometries([LineString(pts)], pc, facecolor='none', edgecolor=RIVER, linewidth=1.1, zorder=2.5)

# ---------- sectors (bands on the Allied side of the line) ----------
lineP = toP(front_ll)
def band(a, b, width_km, color, alpha=1.0, z=4):
    s = toP(seg(a, b))
    poly = s.buffer(-width_km * 1000, single_sided=True, cap_style='flat')   # right-hand = west/Allied side
    ax.add_geometries([poly], proj, facecolor=color, edgecolor='white', linewidth=0.8, alpha=alpha, zorder=z)

# AEF sector from 1917: Argonne to the Seille
band((4.97, 49.20), (6.35, 48.79), 9, AC_LIGHT, z=4)
# First Ypres 1914: AC regulars, Wytschaete-Messines, beside the Indian Corps
band((2.89, 50.808), (2.91, 50.72), 6, AC, z=5)
band((2.835, 50.62), (2.755, 50.525), 6, INDIAN, z=5)
# Somme, 1 July 1916: Maricourt to La Boisselle
band((2.695, 50.012), (2.81, 49.965), 6, AC, z=5)

# front line
ax.add_geometries([front_ll], pc, facecolor='none', edgecolor='white', linewidth=5.2, zorder=6)
ax.add_geometries([front_ll], pc, facecolor='none', edgecolor=FRONT, linewidth=2.8, zorder=6.1)

# ---------- economic targets ----------
briey = affinity.scale(Point(5.90, 49.37).buffer(0.20), 1.0, 0.75)
saar = affinity.scale(Point(6.95, 49.30).buffer(0.24), 1.15, 0.62)
for g, lab, xy in [(briey, 'Briey–Longwy\niron basin', (5.53, 49.42)), (saar, 'Saar\ncoalfield', (6.98, 49.46))]:
    ax.add_geometries([g], pc, facecolor='#6d5a3a', alpha=0.13, edgecolor='#6d5a3a', linewidth=1.0,
                      linestyle=(0, (3, 2)), zorder=4)
    ax.text(*xy, lab, transform=pc, fontsize=9.5, style='italic', color='#5a4a30', ha='center', va='center',
            zorder=10, path_effects=[pe.withStroke(linewidth=3, foreground='white')])

# ---------- Lorraine Offensive arrows ----------
def arrow(pts, w_km=7.0, head_km=None, color=AC, z=8):
    """filled arrow along a quadratic Bezier through (lon, lat) control points, drawn in map metres"""
    xy = proj.transform_points(pc, np.array([p[0] for p in pts]), np.array([p[1] for p in pts]))[:, :2]
    p0, p1, p2 = xy
    t = np.linspace(0, 1, 60)[:, None]
    curve = (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2
    head_km = head_km or w_km * 2.2
    hl = head_km * 1000 * 1.05
    # cut the shaft where the head starts
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(curve, axis=0).T))]
    keep = d <= d[-1] - hl * 0.9
    shaft = LineString(curve[keep]).buffer(w_km * 500, cap_style='flat', join_style='round')
    tip = curve[-1]; base = curve[keep][-1]
    v = (tip - base) / np.hypot(*(tip - base)); n = np.array([-v[1], v[0]])
    hw = head_km * 1000 / 2 * 1.1
    head = Polygon([tip, base + n * hw, base - n * hw])
    shape = unary_union([shaft, head])
    ax.add_geometries([shape], proj, facecolor=color, edgecolor='white', linewidth=1.6, zorder=z)
arrow([(5.80, 48.89), (5.75, 49.07), (5.89, 49.21)], w_km=9)        # St-Mihiel salient to the Briey basin
arrow([(5.545, 49.05), (5.63, 49.09), (5.74, 49.03)], w_km=5.5, head_km=10)        # western face of the salient
arrow([(6.38, 48.79), (6.53, 48.94), (6.82, 49.08)], w_km=10.5)        # up the Seille towards the Saar

# Metz fortress
mx, my = 6.176, 49.12
ax.plot(mx, my, marker='*', markersize=17, color='#333333', markeredgecolor='white', markeredgewidth=1.2,
        transform=pc, zorder=9)

# ---------- places ----------
TOWNS = [  # name, lon, lat, dx, dy (points), ha, size, weight
    ('Paris', 2.35, 48.857, 8, 4, 'left', 13, 'bold'),
    ('Brussels', 4.35, 50.85, 7, 3, 'left', 12, 'bold'),
    ('Luxembourg', 6.13, 49.61, 7, -4, 'left', 11, 'normal'),
    ('Nieuport', 2.75, 51.13, -7, 3, 'right', 10.5, 'normal'),
    ('Ypres', 2.885, 50.851, -8, 3, 'right', 11, 'normal'),
    ('Messines', 2.898, 50.765, 10, -2, 'left', 9.5, 'normal'),
    ('Lille', 3.06, 50.63, 7, 0, 'left', 11, 'normal'),
    ('Arras', 2.78, 50.29, -7, 0, 'right', 11, 'normal'),
    ('Albert', 2.65, 50.0, -7, 0, 'right', 10, 'normal'),
    ('Amiens', 2.30, 49.895, -7, -3, 'right', 11, 'normal'),
    ('Noyon', 3.0, 49.58, 7, 3, 'left', 10, 'normal'),
    ('Soissons', 3.32, 49.38, -3, -13, 'center', 10.5, 'normal'),
    ('Reims', 4.03, 49.26, -7, -9, 'right', 11, 'normal'),
    ('Verdun', 5.38, 49.16, -7, -4, 'right', 11, 'normal'),
    ('Saint-Mihiel', 5.54, 48.89, -9, 1, 'right', 10, 'normal'),
    ('Toul', 5.89, 48.675, -7, -3, 'right', 10, 'normal'),
    ('Nancy', 6.18, 48.69, 3, -13, 'center', 11, 'normal'),
    ('Pont-à-Mousson', 6.06, 48.905, 2, -13, 'center', 9.5, 'normal'),
    ('Château-Salins', 6.51, 48.82, 7, -6, 'left', 9.5, 'normal'),
    ('Briey', 5.94, 49.25, 6, 1, 'left', 9.5, 'normal'),
    ('Saarbrücken', 6.99, 49.235, 7, 1, 'left', 10.5, 'normal'),
    ('Strasbourg', 7.75, 48.58, 7, 0, 'left', 11, 'normal'),
    ('Mulhouse', 7.34, 47.75, 7, 0, 'left', 10.5, 'normal'),
    ('Belfort', 6.86, 47.64, -7, 0, 'right', 10.5, 'normal'),
    ('Basel', 7.59, 47.56, 7, -3, 'left', 10, 'normal'),
    ('Dunkirk', 2.38, 51.03, -7, 2, 'right', 10, 'normal'),
    ('Calais', 1.86, 50.95, -7, 2, 'right', 10, 'normal'),
    ('Boulogne', 1.61, 50.725, -7, 0, 'right', 10, 'normal'),
    ('Rouen', 1.10, 49.44, 6, 3, 'left', 10.5, 'normal'),
    ('Antwerp', 4.40, 51.22, 7, 0, 'left', 10.5, 'normal'),
    ('Liège', 5.57, 50.63, 7, 0, 'left', 10.5, 'normal'),
    ('Koblenz', 7.59, 50.36, 7, 0, 'left', 10.5, 'normal'),
    ('Trier', 6.64, 49.75, 7, 0, 'left', 10, 'normal'),
    ('Châlons', 4.37, 48.96, 7, -3, 'left', 10, 'normal'),
    ('Chaumont', 5.14, 48.11, 7, 0, 'left', 10, 'normal'),
    ('Épinal', 6.45, 48.17, 7, 0, 'left', 10, 'normal'),
]
halo = [pe.withStroke(linewidth=3, foreground='white')]
for n, lo, la, dx, dy, ha, s, wgt in TOWNS:
    ax.plot(lo, la, 'o', ms=4.6 if wgt != 'bold' else 6.5, color='#222', mec='white', mew=0.8, transform=pc, zorder=9)
    ax.annotate(n, xy=(lo, la), xycoords=pc._as_mpl_transform(ax), xytext=(dx, dy), textcoords='offset points',
                ha=ha, va='center', fontsize=s, fontweight=wgt, color=TEXT, path_effects=halo, zorder=10)

def label(txt, lo, la, size=12, color=TEXT, style='normal', weight='normal', ha='center', rot=0, alpha=1, z=10, ls=1.2):
    ax.text(lo, la, txt, transform=pc, fontsize=size, color=color, style=style, weight=weight, ha=ha,
            va='center', rotation=rot, alpha=alpha, zorder=z, linespacing=ls, path_effects=halo)

# countries
for t, lo, la, s in [('FRANCE', 3.3, 47.85, 22), ('BELGIUM', 4.55, 50.42, 17), ('GERMAN EMPIRE', 7.85, 49.95, 18),
                     ('NETHERLANDS', 5.5, 51.62, 14), ('SWITZERLAND', 8.15, 47.33, 13), ('LUX.', 6.0, 49.83, 10),
                     ('UNITED\nKINGDOM', 0.95, 51.52, 11)]:
    label(t, lo, la, size=s, color='#555', weight='bold', alpha=0.9)
label('ALSACE–\nLORRAINE', 7.42, 48.32, size=11, color='#6a6152', weight='bold')
label('North Sea', 1.9, 51.45, size=12, style='italic', color='#4a6d8f')
label('English Channel', 0.95, 50.35, size=11, style='italic', color='#4a6d8f', rot=0)
for t, lo, la, r in [('Somme', 2.05, 50.03, 0), ('Meuse', 5.02, 49.62, 0), ('Moselle', 6.30, 48.48, 0),
                     ('Rhine', 8.05, 48.85, 70), ('Seille', 6.30, 48.97, 0), ('Aisne', 3.62, 49.36, 0),
                     ('Marne', 3.35, 48.98, 0), ('Oise', 3.33, 49.75, 0), ('Yser', 2.53, 50.95, 0)]:
    label(t, lo, la, size=9.5, style='italic', color='#4a6d8f', rot=r)
label('Metz\n(fortress)', mx + 0.07, my + 0.035, size=10.5, ha='left', weight='bold')

# ---------- callouts ----------
def callout(txt, xy_ll, text_ll, ha='left', color=AC, size=11):
    ax.annotate(txt, xy=xy_ll, xycoords=pc._as_mpl_transform(ax), xytext=text_ll,
                textcoords=pc._as_mpl_transform(ax), ha=ha, va='center', fontsize=size, color='#1c1c1c',
                zorder=11, linespacing=1.25,
                bbox=dict(boxstyle='round,pad=0.35', fc='white', ec=color, lw=1.4, alpha=0.95),
                arrowprops=dict(arrowstyle='-', color=color, lw=1.4, shrinkA=0, shrinkB=2))
callout('First Ypres, Oct–Nov 1914\nAC regulars (Wytschaete–Messines)', (2.90, 50.78), (3.35, 51.03), ha='left')
callout('Indian Corps, 1914', (2.77, 50.57), (1.55, 50.55), ha='left', color=INDIAN)
callout('Somme, 1 July 1916\nAC sector, Maricourt–La Boisselle', (2.71, 49.985), (1.05, 49.70), ha='left')
callout('AEF sector from 1917\n(Lorraine–Argonne)', (5.20, 49.10), (4.10, 48.62), ha='left', color='#5f9a52')
callout('Lorraine Offensive\nSept–Oct 1917', (6.62, 48.95), (7.25, 48.95), ha='left')

# ---------- legend ----------
handles = [
    Line2D([], [], color=FRONT, lw=3, label='Front line, 1915–16'),
    Patch(facecolor='white', edgecolor='#9a8f7d', hatch='////', label='Territory held by the enemy, 1915–16'),
    Patch(facecolor='white', edgecolor='#a8a293', hatch='\\\\\\\\', label='German territory held by France'),
    Patch(facecolor=AC, edgecolor='white', label='AC sectors: First Ypres (1914),\nthe Somme (1 July 1916)'),
    Patch(facecolor=INDIAN, edgecolor='white', label='Indian Corps (1914)'),
    Patch(facecolor=AC_LIGHT, edgecolor='white', label='AEF sector from 1917'),
    Line2D([], [], color=AC, lw=0, marker='$➜$', markersize=18, label='Lorraine Offensive, Sept–Oct 1917'),
    Line2D([], [], color='#333', lw=0, marker='*', markersize=13, label='Metz fortress (bypassed)'),
    Patch(facecolor='#e2dbcf', edgecolor='#6d5a3a', linestyle=(0, (3, 2)), label='Iron and coal fields'),
    Line2D([], [], color=BORDER, lw=1.2, label='Frontiers of 1914'),
]
leg = ax.legend(handles=handles, loc='upper right', bbox_to_anchor=(0.995, 0.995), fontsize=11, frameon=True,
                framealpha=0.95, edgecolor='#999', title='The Western Front, 1914–1917', title_fontsize=12.5,
                borderpad=0.8, labelspacing=0.65, handlelength=2.2)
leg.get_title().set_fontweight('bold'); leg.set_zorder(20)

# ---------- inset: France and the AEF's ports ----------
iax = fig.add_axes([0.012, 0.012, 0.27, 0.30], projection=ccrs.LambertConformal(central_longitude=2.5,
                   central_latitude=46.5, standard_parallels=(44, 49)))
iax.set_extent([-5.3, 9.3, 42.2, 51.4], crs=pc)
iax.set_facecolor(SEA)
iax.spines['geo'].set_edgecolor('#666'); iax.spines['geo'].set_linewidth(1.2)
for g, c in [(others, OTHER), (gbr, ALLIED), (geom(['ESP', 'AND', 'MCO']), OTHER), (nld, NEUTRAL), (che, NEUTRAL),
             (lux, NEUTRAL), (france, ALLIED), (belgium, ALLIED), (germany, GERMANY)]:
    iax.add_geometries([g], pc, facecolor=c, edgecolor=BORDER, linewidth=0.5)
iax.add_geometries([german_held], pc, facecolor='none', edgecolor='#9a8f7d', hatch='////', linewidth=0)
iax.add_geometries([front_ll], pc, facecolor='none', edgecolor=FRONT, linewidth=1.6, zorder=5)
aef = toP(seg((4.97, 49.20), (6.35, 48.79))).buffer(-20000, single_sided=True, cap_style='flat')
iax.add_geometries([aef], proj, facecolor=AC_LIGHT, edgecolor='none', zorder=4)
# schematic lines of communication: ports -> Tours -> the AEF base area
hub = (0.69, 47.39); base = (5.6, 48.45)
for p in [(-4.49, 48.39), (-2.21, 47.27), (-0.58, 44.84)]:
    iax.plot([p[0], hub[0], base[0]], [p[1], hub[1], base[1]], color=AC, lw=1.6, ls=(0, (4, 2.5)),
             transform=ccrs.Geodetic(), zorder=6)
ihalo = [pe.withStroke(linewidth=2.6, foreground='white')]
for n, lo, la, dx, dy, ha in [('Brest', -4.49, 48.39, 0, 9, 'center'), ('Saint-Nazaire', -2.21, 47.27, 0, -10, 'center'),
                              ('Bordeaux', -0.58, 44.84, 6, -4, 'left')]:
    iax.plot(lo, la, marker='s', ms=7.5, color=AC, mec='white', mew=1, transform=pc, zorder=8)
    iax.annotate(n, xy=(lo, la), xycoords=pc._as_mpl_transform(iax), xytext=(dx, dy), textcoords='offset points',
                 ha=ha, va='center', fontsize=10, weight='bold', color=TEXT, path_effects=ihalo, zorder=9)
iax.plot(2.35, 48.857, 'o', ms=4, color='#222', transform=pc, zorder=8)
iax.text(2.35, 48.6, 'Paris', transform=pc, fontsize=9, ha='center', va='top', path_effects=ihalo, zorder=9)
iax.text(2.3, 43.4, 'AEF ports and lines of\ncommunication, 1917', transform=pc, fontsize=9.5, ha='center',
         style='italic', path_effects=ihalo, zorder=9, color='#1c1c1c')
# main-map frame
xs = np.linspace(EXT[0], EXT[1], 50); ys = np.linspace(EXT[2], EXT[3], 50)
fr = list(zip(xs, [EXT[2]] * 50)) + list(zip([EXT[1]] * 50, ys)) + list(zip(xs[::-1], [EXT[3]] * 50)) + list(zip([EXT[0]] * 50, ys[::-1]))
x0, x1, y0, y1 = ax.get_extent(crs=proj)
mainframe = box(x0, y0, x1, y1)
iax.add_geometries([mainframe], proj, facecolor='none', edgecolor='#333', linewidth=1.0, linestyle='--', zorder=7)
# white backing behind inset
fig.patches.append(Rectangle((0.006, 0.006), 0.282, 0.312, transform=fig.transFigure, facecolor='white',
                             edgecolor='#888', lw=1, zorder=0))
for p in fig.patches: p.set_zorder(0)
ax.set_zorder(1); iax.set_zorder(3)
fig.patches[-1].set_zorder(2)
# scale bar (main map, approximate at 49.5 N)
sx, sy = 4.55, 47.42
ax.plot([sx, sx + 100 / (111.32 * np.cos(np.radians(49.5)))], [sy, sy], color='#222', lw=3, transform=pc, zorder=12,
        solid_capstyle='butt')
label('100 km', sx + 0.69, sy + 0.08, size=10.5)
fig.savefig(OUT, dpi=100, facecolor='white')
print('wrote', OUT)
