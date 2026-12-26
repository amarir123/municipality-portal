import subprocess,os,time,sys
D='P:/Devs/municipality/branding/tagrawt/'
V='#0b4f45';O='#e0b23c'
def porte(p,s): return (f'<path d="M20 90V46C20 26 34 16 50 8C66 16 80 26 80 46V90" stroke="{p}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="50" cy="47" r="9" fill="{s}"/><path d="M34 88V77A16 16 0 0 1 66 77V88Z" fill="{s}" stroke="{s}" stroke-width="3" stroke-linejoin="round"/>')
def svg(i,vb='0 0 100 100'): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{i}</svg>'
open(D+'kit/symbole-blanc.svg','w',encoding='utf-8').write(svg(porte('#fff',O)))
ic=svg(f'<rect width="100" height="100" fill="{V}"/><g transform="translate(18 18) scale(.64)">{porte("#fff",O)}</g>')
open(D+'kit/icone-app.svg','w',encoding='utf-8').write(ic)
F='<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@500;700&family=Noto+Kufi+Arabic:wght@500;700&family=Noto+Sans+Tifinagh&display=block"><style>*{box-sizing:border-box;margin:0}body{font-family:"Aptos Narrow","Archivo Narrow","Noto Kufi Arabic","Noto Sans Tifinagh",sans-serif;overflow:hidden}svg{display:block}'
def logo(c,ar,tz,sym): return f'<div class="l">{svg(sym,"13 2 74 94")}<div><b style="color:{c}">Tagrawt</b><i style="color:{ar}">تاكراوت</i><u style="color:{tz}">ⵜⴰⴳⵔⴰⵡⵜ</u></div></div>'
LC='.l{display:flex;align-items:center;gap:56px}.l svg{height:380px;width:300px}.l div{display:grid}.l b{font-size:200px;line-height:1.14}.l i{font-style:normal;font-weight:700;font-size:80px;line-height:1.4}.l u{text-decoration:none;font-size:64px;line-height:1.1}'
P={'logo-couleur':(1200,560,F+LC+'body{padding:60px 70px}</style>'+logo(V,'#12312b','#8a6200',porte(V,O)),1),
'logo-blanc':(1200,560,F+LC+'body{padding:60px 70px}</style>'+logo('#fff','#fff',O,porte('#fff',O)),1),
'icone-app-1024':(1024,1024,F+'svg{width:1024px;height:1024px}</style>'+ic,0),
'icone-app-512':(512,512,F+'svg{width:512px;height:512px}</style>'+ic,0),
'facebook-profil':(1024,1024,F+'svg{width:1024px;height:1024px}</style>'+ic,0),
'facebook-couverture':(1640,624,F+f'body{{background:{V};color:#fff;height:624px;display:grid;place-items:center;text-align:center}}.c{{display:flex;align-items:center;gap:44px;justify-content:center}}.c svg{{height:210px;width:166px}}h1{{font-size:150px;line-height:1}}.a{{font-size:52px;font-weight:700;margin-top:20px;line-height:1.5}}.f{{font-size:42px;color:#f6d77d;margin-top:2px}}</style><div><div class="c">{svg(porte("#fff",O),"13 2 74 94")}<h1>Tagrawt</h1></div><p class="a" dir="rtl">تاكراوت، الجماعة الرقمية</p><p class="f">La commune numérique</p></div>',0)}
E='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
T=os.environ['TEMP'].replace('\\','/')+'/tagrawt-kit'; os.makedirs(T,exist_ok=True)
for n,(w,h,html,tr) in P.items():
    open(f'{T}/{n}.html','w',encoding='utf-8').write('<!doctype html>'+html)
    out=f'{D}kit/{n}.png'
    if os.path.exists(out): os.remove(out)
    a=[E,'--headless=new','--disable-gpu','--hide-scrollbars',f'--user-data-dir={T}/prof',f'--window-size={w},{h}','--virtual-time-budget=8000',f'--screenshot={out}']+(['--default-background-color=00000000'] if tr else [])+[f'file:///{T}/{n}.html']
    subprocess.run(a,capture_output=True,timeout=60)
    for _ in range(20):
        if os.path.exists(out): break
        time.sleep(.5)
    print(n,os.path.exists(out))
