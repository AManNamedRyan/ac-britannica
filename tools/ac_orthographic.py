# Draws content/images/ac-orthographic.png from Natural Earth 10m data (public domain).
# Data: naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries.zip and ne_10m_admin_1_states_provinces.zip, unzipped under /tmp/ne/.
# Needs: pip install cartopy geopandas. Edit TERR to change which territories are shaded.
import geopandas as gpd, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.path as mpath
import cartopy.crs as ccrs
from shapely.geometry import box

W=gpd.read_file('/tmp/ne/ne_10m_admin_0_countries/ne_10m_admin_0_countries.shp')
A1=gpd.read_file('/tmp/ne/ne_10m_admin_1_states_provinces/ne_10m_admin_1_states_provinces.shp')
TERR=['VIR','ASM','CUB','DOM','GUM','HTI','LBR','MHL','FSM','PLW','PAN','PHL','PRI','NIC','MNP']
SMALL=['VIR','ASM','GUM','MNP','PLW','FSM','MHL']   # get a locator circle
LAND='#c9c9c9'; OCEAN='#dce8f3'; EDGE='#ffffff'; AC='#2f6b3a'; TER='#8cc47f'; RIM='#8a9aab'
col=W.ADM0_A3
ac=W[col=='USA']; ter=W[col.isin(TERR)]; other=W[~col.isin(TERR+['USA'])]
shanghai=A1[A1.name=='Shanghai']
pc=ccrs.PlateCarree()

def draw(ax, lw=0.35):
    ax.set_facecolor(OCEAN)
    ax.add_geometries(other.geometry, pc, facecolor=LAND, edgecolor=EDGE, linewidth=lw)
    ax.add_geometries(ter.geometry, pc, facecolor=TER, edgecolor=EDGE, linewidth=lw)
    ax.add_geometries(shanghai.geometry, pc, facecolor=TER, edgecolor=EDGE, linewidth=lw*0.6)
    ax.add_geometries(ac.geometry, pc, facecolor=AC, edgecolor=EDGE, linewidth=lw)

def circles(ax, codes, r_deg, color, extra=()):
    pts=[]
    for c in codes:
        g=W[col==c].geometry.union_all()
        pts.append(g.representative_point() if c not in ('MHL','FSM') else g.centroid)
    pts+=list(extra)
    for p in pts:
        x,y=p.x,p.y
        ax.add_patch(plt.Circle((x,y), r_deg, transform=pc, fill=False, edgecolor=color, linewidth=1.6, zorder=5))

S=15
fig=plt.figure(figsize=(S,S), dpi=100)
fig.patch.set_alpha(0)
main=fig.add_axes([0.02,0.02,0.96,0.96], projection=ccrs.Orthographic(-98, 27))
main.set_global(); draw(main)
main.patch.set_facecolor(OCEAN)
main.spines['geo'].set_edgecolor(RIM); main.spines['geo'].set_linewidth(1.5)
circles(main, ['VIR','ASM'], 2.2, '#3d7f3f')

def inset(rect, centre, halfkm, small, r, extra=()):
    ax=fig.add_axes(rect, projection=ccrs.Orthographic(*centre))
    h=halfkm*1000; ax.set_xlim(-h,h); ax.set_ylim(-h,h)
    draw(ax, lw=0.5)
    th=np.linspace(0,2*np.pi,200); circ=mpath.Path(np.c_[np.sin(th),np.cos(th)]*0.5+0.5)
    ax.set_boundary(circ, transform=ax.transAxes)
    ax.spines['geo'].set_edgecolor(RIM); ax.spines['geo'].set_linewidth(1.5)
    # white halo ring behind
    fig.patches.append(plt.Circle((rect[0]+rect[2]/2, rect[1]+rect[3]/2), rect[2]/2+0.008, transform=fig.transFigure, facecolor='white', edgecolor='none', zorder=-1))
    circles(ax, small, r, '#3d7f3f', extra)
    return ax

from shapely.geometry import Point
sh=shanghai.geometry.union_all().centroid
d=0.27
inset([0.0, 0.73, d, d], (121.5, 22), 1850, [], 0.9, extra=[sh])
inset([0.0, 0.0, d, d], (152, 10), 2700, ['GUM','MNP','PLW','FSM','MHL'], 1.4)
inset([0.73, 0.0, d, d], (-9.5, 7.5), 900, [], 0)
# bring halos behind axes
for p in fig.patches: p.set_zorder(0)
for a in fig.axes: a.set_zorder(1)
fig.savefig('content/images/ac-orthographic.png', transparent=False, facecolor=(0,0,0,0), dpi=100)
print('ok')
