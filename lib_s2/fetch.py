import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
A=os.path.join(os.getcwd(),'assets/')   # run from the work dir
def get(u):
    r=urllib.request.Request(u,headers={'User-Agent':'shorts-builder'})
    return urllib.request.urlopen(r,timeout=90).read()
def save(u,p):
    if os.path.exists(p) and os.path.getsize(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True); d=get(u); open(p,'wb').write(d)
def job(a):
    kind,n,res=a
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+n))
        if kind=='m':
            g=f['gltf'][res]['gltf']; save(g['url'],A+f'm/{n}/{n}.gltf')
            for k,v in g['include'].items(): save(v['url'],A+f'm/{n}/{k}')
        elif kind=='t':
            for k,s in (('Diffuse','d'),('nor_gl','n'),('Rough','r')):
                if k in f: save(f[k][res]['jpg']['url'],A+f't/{n}_{s}.jpg')
        else: save(f['hdri'][res]['hdr']['url'],A+f'h/{n}.hdr')
        return 'ok '+n
    except Exception as e: return f'FAIL {n} {e!r}'
M='garden_gnome rusted_spade_01 jacaranda_tree boulder_01 bronze_shark_statue ocean_buoy lifebuoy rubber_duck_toy wooden_picnic_table barrel_03 planter_box_01 rock_face_01 moon_rock_01 shrub_01 wooden_bucket_01 picke_dirty_01 flood_lights wooden_crate_01 flower_gazania garden_hose_wall_mounted_01 outdoor_table_chair_set_01 street_lamp_01'.split()
T='leafy_grass excavated_soil_wall dirt rock_wall_08 cliff_side rock_face_03 snow_02 rusty_metal_sheet white_planks_clean grey_roof_tiles brown_planks_05 rusty_corrugated_iron rock_boulder_dry red_laterite_soil_stones rocks_ground_01'.split()
H='kloofendal_43d_clear_puresky kloofendal_48d_partly_cloudy_puresky qwantani_sunset_puresky qwantani_dusk_2_puresky'.split()
J=[('m',n,'1k') for n in M]+[('t',n,'2k') for n in T]+[('h',n,'2k') for n in H]
with ThreadPoolExecutor(8) as ex:
    for r in ex.map(job,J): print(r)
for f in ('planets/earth_atmos_2048.jpg','waternormals.jpg'):
    save('https://raw.githubusercontent.com/mrdoob/three.js/r180/examples/textures/'+f,A+os.path.basename(f)); print('ok',f)
