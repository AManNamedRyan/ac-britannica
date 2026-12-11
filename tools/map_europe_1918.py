# Europe after the peace of 1918 (AC World): the Treaty of Versailles (28 June 1918) and the
# companion settlements, drawn from modern Natural Earth 10m polygons (public domain) with
# hand-digitised historical lines where modern borders do not follow the old ones.
#   /tmp/ne/ne_10m_admin_0_countries, /tmp/ne/ne_10m_admin_1_states_provinces,
#   /tmp/ne_extra/ne_10m_lakes (naturalearth.s3.amazonaws.com)
import geopandas as gpd, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib.patches import Patch, Circle
from matplotlib.lines import Line2D
import cartopy.crs as ccrs
from shapely.geometry import Polygon, box, Point
from shapely.ops import unary_union

OUT = '/home/claude/mapwork/ww1/europe-after-versailles-1918.png'
BUKOVINA = 'AH'        # 'AH' = stays Habsburg (literal canon: only Galicia, Trentino, Trieste, Transylvania lost); 'ROU' = to Romania
plt.rcParams['font.family'] = 'DejaVu Sans'

W = gpd.read_file('/tmp/ne/ne_10m_admin_0_countries/ne_10m_admin_0_countries.shp')
A1 = gpd.read_file('/tmp/ne/ne_10m_admin_1_states_provinces/ne_10m_admin_1_states_provinces.shp')
LAKES = gpd.read_file('/tmp/ne_extra/ne_10m_lakes/ne_10m_lakes.shp')
pc = ccrs.PlateCarree()

def c(*codes):
    return unary_union(W[W.ADM0_A3.isin(codes)].geometry.values)
def a1(code, names):
    s = A1[(A1.adm0_a3 == code) & (A1.name.isin(names))]
    missing = set(names) - set(s.name)
    assert not missing, (code, missing)
    return unary_union(s.geometry.values)
P = Polygon
EUROPE = box(-30, 25, 60, 82)

# ---------------- hand-drawn historical lines (approximate) ----------------
# Interwar German-Polish frontier west of the corridor (Baltic at Piasnica to the Austrian Silesian border)
WEST_LINE = [(18.05, 54.83), (18.00, 54.70), (17.95, 54.55), (17.85, 54.40), (17.68, 54.25), (17.55, 54.10),
             (17.45, 53.85), (17.40, 53.68), (17.28, 53.50), (17.20, 53.38), (17.00, 53.22), (16.78, 53.12),
             (16.55, 53.00), (16.25, 52.90), (16.05, 52.87), (15.88, 52.75), (15.83, 52.55), (15.88, 52.35),
             (15.90, 52.20), (16.02, 52.12), (16.20, 51.98), (16.38, 51.82), (16.55, 51.72), (16.80, 51.60),
             (17.05, 51.55), (17.30, 51.58), (17.55, 51.48), (17.75, 51.40), (17.92, 51.25), (18.10, 51.15),
             (18.30, 51.12), (18.45, 51.03), (18.48, 50.88), (18.55, 50.72), (18.70, 50.58), (18.85, 50.45),
             (18.90, 50.37), (18.82, 50.30), (18.75, 50.22), (18.62, 50.17), (18.45, 50.08), (18.37, 49.97)]
GER_WEST = P(WEST_LINE + [(18.2, 49.6), (13.5, 49.6), (13.5, 55.8), (18.05, 55.8)])
# Southern frontier of East Prussia (incl. the Marienwerder plebiscite area kept by Germany)
GER_EP = P([(18.95, 54.10), (18.88, 53.95), (18.86, 53.75), (18.86, 53.58), (19.10, 53.60), (19.30, 53.64),
            (19.45, 53.56), (19.70, 53.45), (20.05, 53.30), (20.30, 53.25), (20.70, 53.30), (21.10, 53.32),
            (21.60, 53.45), (22.10, 53.52), (22.40, 53.75), (22.65, 53.98), (22.80, 54.36), (23.6, 54.36),
            (23.6, 56.0), (18.95, 56.0)])
DANZIG = P([(18.56, 54.47), (18.47, 54.42), (18.40, 54.36), (18.38, 54.28), (18.50, 54.22), (18.65, 54.18),
            (18.78, 54.16), (18.88, 54.12), (18.95, 54.10), (19.05, 54.12), (19.15, 54.20), (19.25, 54.28),
            (19.35, 54.33), (19.40, 54.40), (18.90, 54.52), (18.60, 54.50)])
MEMEL = P([(20.90, 55.90), (21.20, 55.88), (21.45, 55.75), (21.70, 55.55), (22.10, 55.35), (22.55, 55.15),
           (22.85, 55.07), (22.60, 55.04), (22.20, 55.05), (21.90, 55.07), (21.60, 55.13), (21.35, 55.26),
           (21.10, 55.30), (20.90, 55.30)])
# Finland's Tartu (1920) frontier: Karelian Isthmus and Ladoga Karelia, Salla, Petsamo
FIN_KARELIA = P([(27.0, 60.3), (27.7, 60.45), (29.98, 60.17), (30.55, 60.42), (31.3, 60.9), (32.0, 61.30),
                 (32.7, 61.70), (33.1, 62.10), (32.8, 62.60), (31.6, 63.0), (30.0, 63.2), (27.0, 63.0)])
FIN_SALLA = P([(28.9, 66.3), (29.6, 66.45), (30.1, 66.65), (30.1, 67.20), (29.5, 67.40), (28.9, 67.0)])
FIN_PETSAMO = P([(28.7, 68.85), (29.3, 69.40), (30.0, 69.75), (31.1, 69.95), (31.9, 69.80), (31.5, 69.45),
                 (30.6, 69.00), (29.5, 68.65)])
VLORE = P([(19.25, 40.62), (19.55, 40.60), (19.75, 40.45), (19.75, 40.25), (19.55, 40.15), (19.35, 40.30),
           (19.25, 40.45)])
BUDJAK = P([(28.15, 45.45), (28.6, 45.25), (29.0, 45.2), (29.7, 45.10), (30.0, 45.6), (30.3, 45.95), (30.45, 46.1),
            (30.1, 46.25), (29.7, 46.45), (29.2, 46.55), (28.9, 46.45), (28.3, 45.9)])
SPANISH_MOROCCO = P([(-6.5, 34.95), (-5.5, 34.92), (-4.5, 34.88), (-3.5, 34.85), (-2.4, 35.05), (-1.9, 35.15),
                     (-1.9, 36.2), (-6.5, 36.2)])
DODECANESE = box(26.2, 35.3, 29.8, 37.6)

# ---------------- states ----------------
rus_all = c('RUS').intersection(EUROPE)
kalin = a1('RUS', ['Kaliningrad'])
pol_mod = c('POL')
ger_from_pol = pol_mod.intersection(unary_union([GER_WEST, GER_EP])).difference(DANZIG)
danzig = pol_mod.intersection(DANZIG)
memel = c('LTU').intersection(MEMEL)
saar = a1('DEU', ['Saarland'])
galicia_e = a1('UKR', ["L'viv", "Ternopil'", "Ivano-Frankivs'k"])
transcarp = a1('UKR', ['Transcarpathia'])
chernivtsi = a1('UKR', ['Chernivtsi'])
suceava = a1('ROU', ['Suceava'])
bukovina = unary_union([chernivtsi, suceava])
vojvodina = a1('SRB', ['Južno-Backi', 'Severno-Backi', 'Zapadno-Backi', 'Južno-Banatski', 'Severno-Banatski',
                       'Srednje-Banatski', 'Sremski'])
littoral_svn = a1('SVN', ['Piran', 'Bovec', 'Kobarid', 'Tolmin', 'Kanal', 'Brda', 'Nova Goriška', 'Šempeter-Vrtojba',
                          'Miren-Kostanjevica', 'Komen', 'Sežana', 'Hrpelje-Kozina', 'Koper', 'Izola', 'Cerkno',
                          'Ajdovščina', 'Divaca'])
istria = a1('HRV', ['Istarska'])
dalmatia = a1('HRV', ['Zadarska', 'Šibensko-Kninska', 'Splitsko-Dalmatinska', 'Dubrovacko-Neretvanska'])
transnistria = a1('MDA', ['Transnistria', 'Stîngă Nistrului', 'Camenca', 'Grigoriopol'])
s_dobruja = a1('BGR', ['Dobrich', 'Silistra'])
dodecanese = a1('GRC', ['Notio Aigaio']).intersection(DODECANESE)
vlore = c('ALB').intersection(VLORE)
hatay = a1('TUR', ['Hatay'])
kars = a1('TUR', ['Kars', 'Ardahan', 'Artvin', 'Iğdir'])
fin_add = c('RUS').intersection(unary_union([FIN_KARELIA, FIN_SALLA, FIN_PETSAMO]))
budjak = c('UKR').intersection(BUDJAK)
sp_mor = c('MAR').intersection(SPANISH_MOROCCO)

S = {}   # name -> geometry
S['United Kingdom'] = c('GBR', 'IRL', 'IMN', 'GGY', 'JEY')
S['Gibraltar'] = c('GIB'); S['Malta'] = c('MLT'); S['Cyprus'] = c('CYP', 'CYN', 'CNM', 'ESB', 'WSB')
S['France'] = c('FRA').intersection(box(-6, 41, 10, 52))
S['Belgium'] = c('BEL'); S['Netherlands'] = c('NLD'); S['Luxembourg'] = c('LUX'); S['Switzerland'] = c('CHE', 'LIE')
S['Spain'] = c('ESP', 'AND'); S['Portugal'] = c('PRT').intersection(box(-10, 36, -6, 43))
S['Denmark'] = unary_union([c('DNK').intersection(box(7, 54, 16, 58)), c('FRO')]); S['Norway'] = c('NOR').intersection(box(3, 57, 32, 72))
S['Sweden'] = c('SWE')
S['Italy'] = unary_union([c('ITA', 'SMR', 'VAT'), littoral_svn, istria, vlore, dodecanese])
S['Germany'] = unary_union([c('DEU').difference(saar), ger_from_pol, kalin])
S['Poland'] = unary_union([pol_mod.difference(ger_from_pol).difference(danzig), galicia_e])
S['Lithuania'] = c('LTU').difference(memel); S['Latvia'] = c('LVA'); S['Estonia'] = c('EST')
S['Finland'] = unary_union([c('FIN'), fin_add])
ah_parts = {
    'Austria': c('AUT'),
    'Bohemia–Moravia': c('CZE'),
    'Slovakia': c('SVK'),
    'Hungary': unary_union([c('HUN'), vojvodina, transcarp]),
    'Croatia–Slavonia': c('HRV').difference(istria).difference(dalmatia),
    'Dalmatia': dalmatia,
    'Slovenia': c('SVN').difference(littoral_svn),
    'Bosnia–Herzegovina': c('BIH'),
}
if BUKOVINA == 'AH':
    ah_parts['Bukovina'] = bukovina
S['Austria-Hungary'] = unary_union(list(ah_parts.values()))
rou = unary_union([c('ROU'), c('MDA').difference(transnistria), budjak, s_dobruja])
S['Romania'] = rou.difference(suceava) if BUKOVINA == 'AH' else unary_union([rou, chernivtsi])
S['Soviet Russia'] = unary_union([rus_all.difference(kalin).difference(fin_add), c('BLR'),
                                  c('UKR').difference(unary_union([galicia_e, transcarp, chernivtsi, budjak])),
                                  transnistria, c('KAZ').intersection(EUROPE)])
if BUKOVINA != 'AH':
    S['Soviet Russia'] = S['Soviet Russia']  # Chernivtsi went to Romania above
S['Transcaucasia'] = unary_union([c('GEO', 'ARM', 'AZE'), kars])
S['Serbia'] = unary_union([c('SRB').difference(vojvodina), c('KOS'), c('MKD')])
S['Montenegro'] = c('MNE'); S['Albania'] = c('ALB').difference(vlore)
S['Greece'] = c('GRC').difference(dodecanese)
S['Bulgaria'] = c('BGR').difference(s_dobruja)
S['Ottoman Empire'] = c('TUR').difference(hatay).difference(kars)
# outside Europe
S['French North Africa'] = unary_union([c('MAR').difference(sp_mor), c('DZA'), c('TUN')])
S['Spanish Morocco'] = sp_mor
S['Libya'] = c('LBY')
S['Egypt'] = c('EGY')
S['Syria–Lebanon'] = unary_union([c('SYR', 'LBN'), hatay])
S['Palestine'] = c('ISR', 'PSX', 'JOR')
S['Iraq'] = c('IRQ')
S['other'] = c('IRN', 'SAU', 'KWT', 'TKM', 'UZB', 'SDN', 'TCD', 'NER', 'MLI', 'MRT', 'SAH', 'ISL')

# ---------------- colours ----------------
BRIT = '#e6a3ad'; FR = '#9db7d8'; IT = '#a9cc98'
COL = {
    'United Kingdom': BRIT, 'Gibraltar': BRIT, 'Malta': BRIT, 'Cyprus': BRIT,
    'France': FR, 'Italy': IT, 'Germany': '#c9bfae', 'Austria-Hungary': '#eedb8e', 'Poland': '#d4a8cf',
    'Soviet Russia': '#f1c9a0', 'Transcaucasia': '#e3d6c6', 'Romania': '#a8d2c6', 'Serbia': '#c3b5de',
    'Montenegro': '#9fbfdc', 'Albania': '#f0c3a8', 'Greece': '#a6d0e6', 'Bulgaria': '#cbd99b',
    'Ottoman Empire': '#dcc6a3', 'Belgium': '#e8dc9c', 'Netherlands': '#f2c99e', 'Luxembourg': '#c8b8dc',
    'Switzerland': '#d8c3e3', 'Spain': '#ebdfb9', 'Portugal': '#b9d4a4', 'Denmark': '#d2e2a9', 'Norway': '#d5c6e2',
    'Sweden': '#b7d6e3', 'Finland': '#e6cde6', 'Estonia': '#c6e2c1', 'Latvia': '#ecc6ae', 'Lithuania': '#d9e2a2',
    'French North Africa': FR, 'Spanish Morocco': '#ebdfb9', 'Libya': IT, 'Egypt': BRIT,
    'Syria–Lebanon': FR, 'Palestine': BRIT, 'Iraq': BRIT, 'other': '#dadada',
}
HATCHED = {'Egypt': 'British protectorate', 'Palestine': 'British mandate', 'Iraq': 'British mandate',
           'Syria–Lebanon': 'French mandate', 'French North Africa': 'French protectorates and colonies',
           'Transcaucasia': 'contested'}
SEA = '#dce8f3'; BORDER = '#555555'

proj = ccrs.LambertAzimuthalEqualArea(central_longitude=15, central_latitude=50)
fig = plt.figure(figsize=(16, 15.4), dpi=100)
ax = fig.add_axes([0, 0, 1, 1], projection=proj)
X0, X1, Y0, Y1 = -2380e3, 2480e3, -2280e3, 2400e3
ax.set_xlim(X0, X1); ax.set_ylim(Y0, Y1)
ax.set_facecolor(SEA)
ax.spines['geo'].set_edgecolor('#8a9aab'); ax.spines['geo'].set_linewidth(1.2)

for n, g in S.items():
    ax.add_geometries([g], pc, facecolor=COL[n], edgecolor=BORDER, linewidth=0.55, zorder=2)
    if n in HATCHED:
        ax.add_geometries([g], pc, facecolor='none', edgecolor='white', hatch='///', linewidth=0, zorder=2.2)
# League / free territories
LEAGUE = {'Danzig': danzig, 'Saar': saar, 'Memel': memel}
for n, g in LEAGUE.items():
    ax.add_geometries([g], pc, facecolor='#f4f4f4', edgecolor=BORDER, linewidth=0.55, zorder=2.4)
    ax.add_geometries([g], pc, facecolor='none', edgecolor='#888', hatch='////', linewidth=0, zorder=2.5)
# Habsburg internal boundaries (illustrative)
for n, g in ah_parts.items():
    ax.add_geometries([g], pc, facecolor='none', edgecolor='#9c8a3c', linewidth=0.7, linestyle=(0, (3, 2)), zorder=2.6)
ax.add_geometries([S['Austria-Hungary']], pc, facecolor='none', edgecolor=BORDER, linewidth=0.9, zorder=2.7)
# lakes
lk = LAKES[LAKES.intersects(box(-12, 30, 50, 72)) & (LAKES.scalerank <= 4)]
ax.add_geometries(lk.geometry, pc, facecolor=SEA, edgecolor='#8aa5c0', linewidth=0.3, zorder=2.8)

halo = [pe.withStroke(linewidth=3, foreground='white')]
def lab(t, lo, la, size=13, weight='bold', color='#333', style='normal', rot=0, z=10, ls=1.1, alpha=1):
    ax.text(lo, la, t, transform=pc, fontsize=size, fontweight=weight, color=color, style=style, rotation=rot,
            ha='center', va='center', zorder=z, linespacing=ls, path_effects=halo, alpha=alpha)
def lead(t, xy, txt_xy, size=10.5, weight='bold', ha='center', style='normal'):
    ax.annotate(t, xy=xy, xycoords=pc._as_mpl_transform(ax), xytext=txt_xy, textcoords=pc._as_mpl_transform(ax),
                fontsize=size, fontweight=weight, style=style, color='#333', ha=ha, va='center', zorder=11,
                path_effects=halo, arrowprops=dict(arrowstyle='-', color='#555', lw=0.8, shrinkA=1, shrinkB=1))

# state labels
for t, lo, la, s in [
    ('UNITED\nKINGDOM', -2.0, 53.4, 13), ('FRANCE', 2.4, 46.8, 17), ('SPAIN', -3.8, 40.0, 16),
    ('PORTUGAL', -8.0, 39.7, 10), ('ITALY', 12.8, 42.6, 14), ('GERMANY', 10.0, 51.6, 17),
    ('AUSTRIA-\nHUNGARY', 17.2, 47.75, 14.5), ('POLAND', 20.8, 51.6, 15), ('SOVIET RUSSIA', 36.0, 56.5, 20),
    ('ROMANIA', 25.2, 45.9, 13), ('BULGARIA', 25.3, 42.7, 11.5), ('SERBIA', 21.0, 43.6, 11),
    ('GREECE', 21.9, 39.4, 12), ('OTTOMAN EMPIRE', 32.8, 39.2, 15), ('SWEDEN', 15.2, 62.8, 14),
    ('NORWAY', 9.5, 61.6, 13), ('FINLAND', 26.5, 63.2, 14), ('DENMARK', 9.2, 56.15, 9.5),
    ('ESTONIA', 25.8, 58.75, 9.5), ('LATVIA', 25.4, 56.85, 9.5), ('LITHUANIA', 24.0, 55.35, 9.5),
    ('TRANS-\nCAUCASIA', 44.0, 41.6, 9.5), ('FRENCH NORTH AFRICA', 3.0, 33.8, 13), ('LIBYA', 16.0, 31.0, 13),
    ('EGYPT', 29.2, 29.9, 12), ('SYRIA AND\nLEBANON', 38.2, 34.9, 10), ('IRAQ', 40.9, 33.6, 10),
    ('PALESTINE', 35.9, 31.15, 9.5)]:
    lab(t, lo, la, size=s)
lead('NETHERLANDS', (5.6, 52.3), (3.3, 53.75), size=9.5)
lead('BELGIUM', (4.6, 50.6), (1.4, 51.45), size=9.5)
lead('LUXEMBOURG', (6.1, 49.75), (3.2, 49.55), size=8.5)
lead('SWITZERLAND', (8.2, 46.8), (5.6, 45.25), size=9.5)
lead('MONTENEGRO', (19.25, 42.75), (17.6, 41.85), size=8.5)
lead('ALBANIA', (20.0, 41.1), (21.2, 40.2), size=8.5)
lead('Free City of Danzig', (18.75, 54.33), (16.2, 55.45), size=9, weight='normal', style='italic')
lead('Memel Territory', (21.5, 55.55), (19.6, 56.75), size=9, weight='normal', style='italic')
lead('Saar Basin\n(League of Nations)', (7.0, 49.4), (8.9, 50.45), size=8.5, weight='normal', style='italic')
lead('Gibraltar (UK)', (-5.35, 36.14), (-7.4, 35.1), size=9, weight='normal')
lead('Malta (UK)', (14.4, 35.9), (13.0, 34.8), size=9, weight='normal')
lead('Cyprus (UK)', (33.3, 35.1), (31.0, 36.2), size=9, weight='normal')
lead('Dodecanese (It.)', (27.6, 36.3), (25.8, 34.85), size=8.5, weight='normal')
lead('Vlorë (It.)', (19.5, 40.42), (18.0, 39.95), size=8.5, weight='normal')
lead('Spanish\nMorocco', (-4.3, 35.1), (-3.0, 36.1), size=8.5, weight='normal')
for x, y in [(-5.35, 36.14), (14.4, 35.9)]:
    ax.add_patch(Circle((x, y), 0.55, transform=pc, fill=False, edgecolor='#b0505f', lw=1.5, zorder=9))

# Habsburg crown lands (illustrative) and transferred regions
ital = dict(size=8.5, weight='normal', style='italic', color='#5b4f1d')
for t, lo, la in [('Austria', 13.9, 47.15), ('Bohemia–Moravia', 15.4, 49.8), ('Slovakia', 19.4, 48.75),
                  ('Hungary', 20.4, 46.55), ('Croatia–\nSlavonia', 16.2, 45.55), ('Bosnia–\nHerzegovina', 18.05, 44.4),
                  ('Dalmatia', 15.75, 43.55), ('Slovenia', 14.85, 46.2)] + ([('Bukovina', 25.6, 47.95)] if BUKOVINA == 'AH' else []):
    lab(t, lo, la, **ital)
chg = dict(size=8.5, weight='normal', style='italic', color='#444')
for t, lo, la in [('Alsace–\nLorraine', 7.15, 48.45), ('Galicia', 22.6, 49.75), ('Transylvania', 24.2, 46.55),
                  ('Bessarabia', 28.6, 47.0), ('South Tyrol', 11.4, 46.65), ('Istria', 13.85, 45.25),
                  ('Posen', 17.0, 52.35), ('W. Prussia', 18.1, 53.55), ('East Prussia\n(Germany)', 21.0, 54.15)]:
    lab(t, lo, la, **chg)

for t, lo, la, s, r in [('North Sea', 3.5, 56.0, 12, 0), ('Baltic Sea', 19.6, 57.75, 11, 0),
                        ('Mediterranean Sea', 18.0, 34.4, 13, 0), ('Black Sea', 34.0, 43.3, 12, 0),
                        ('Atlantic\nOcean', -9.5, 47.5, 13, 0), ('Norwegian Sea', 3.0, 65.5, 12, 0)]:
    lab(t, lo, la, size=s, weight='normal', style='italic', color='#4a6d8f', rot=r)

handles = [
    Patch(facecolor=BRIT, edgecolor=BORDER, label='British Empire'),
    Patch(facecolor=BRIT, edgecolor=BORDER, hatch='///', label='British protectorate or mandate'),
    Patch(facecolor=FR, edgecolor=BORDER, hatch='///', label='French protectorate, colony or mandate'),
    Patch(facecolor='#f4f4f4', edgecolor='#888', hatch='////', label='Free city or League territory'),
    Patch(facecolor='#e3d6c6', edgecolor=BORDER, hatch='///', label='Contested (Russian Civil War)'),
    Line2D([], [], color='#9c8a3c', lw=1, ls=(0, (3, 2)), label='Crown lands of the federal\nHabsburg monarchy (approx.)'),
]
leg = ax.legend(handles=handles, loc='upper left', bbox_to_anchor=(0.008, 0.992), fontsize=11, frameon=True,
                framealpha=0.95, edgecolor='#999', title='Europe after the peace of 1918', title_fontsize=12.5,
                borderpad=0.8, labelspacing=0.7, handlelength=2.2)
leg.get_title().set_fontweight('bold'); leg.set_zorder(20)
fig.savefig(OUT, dpi=100, facecolor='white')
print('wrote', OUT)
