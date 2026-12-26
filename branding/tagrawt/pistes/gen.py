import math,io
V='#0b4f45';O='#e0b23c';B='#ffffff'
def pol(r,a): a=math.radians(a); return 50+r*math.cos(a),50+r*math.sin(a)
def croix(c,l,w,): return f'<path d="M50 {50-l}V{50+l}M{50-l} 50H{50+l}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
def A(p,s):
    o=''
    for i in range(8):
        a=i*45-90
        x,y=pol(41,a); o+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="5.6" fill="{s if i%2 else p}"/>'
        x1,y1=pol(27,a-14);x2,y2=pol(27,a+14)
        o+=f'<path d="M{x1:.2f} {y1:.2f}A27 27 0 0 1 {x2:.2f} {y2:.2f}" stroke="{s if i%2 else p}" stroke-width="8" stroke-linecap="round" fill="none"/>'
    return o+f'<circle cx="50" cy="50" r="10" fill="{s}"/>'
def Bb(p,s):
    return (f'<path d="M20 90V46C20 26 34 16 50 8C66 16 80 26 80 46V90" stroke="{p}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
            f'<circle cx="50" cy="47" r="9" fill="{s}"/>'
            f'<path d="M34 88V77A16 16 0 0 1 66 77V88Z" fill="{s}" stroke="{s}" stroke-width="3" stroke-linejoin="round"/>')
def C(p,s,t):
    q=f'x="19" y="19" width="62" height="62" rx="5"'
    return f'<rect {q} fill="{p}"/><rect {q} fill="{p}" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="25" fill="none" stroke="{s}" stroke-width="3.5"/>'+f'<path d="M39 37H61L39 63H61Z" stroke="{t}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
def svg(i,extra='viewBox="0 0 100 100"'): return f'<svg xmlns="http://www.w3.org/2000/svg" {extra}>{i}</svg>'
L=[('1','L’assemblée','8 personnes autour d’une même table',A(V,O),A(B,O)),
   ('2','La porte','Le citoyen à la porte ouverte de la commune',Bb(V,O),Bb(B,O)),
   ('3','Le zellige','L’étoile à 8 branches et la lettre ⴳ, style sceau officiel',C(V,O,B),C(B,O,V))]
for n,_,_,c,f in L:
    open(f'logo-{n}.svg','w',encoding='utf-8').write(svg(c))
    open(f'icone-{n}.svg','w',encoding='utf-8').write(svg(f'<rect width="100" height="100" fill="{V}"/><g transform="translate(17 17) scale(.66)">{f}</g>'))
def icone(f): return svg(f'<rect width="100" height="100" fill="{V}"/><g transform="translate(17 17) scale(.66)">{f}</g>')
cards=''
for n,t,d,c,f in L:
    cards+=f'''<section><div class="t"><b>{n}</b><div><h2>{t}</h2><p>{d}</p></div></div>
<div class="r"><div class="mot">{svg(c)}<div><span class="lat">Tagrawt</span><span class="ar" dir="rtl">تاكراوت</span><span class="tz">ⵜⴰⴳⵔⴰⵡⵜ</span></div></div>
<div class="app">{icone(f)}<small>Tagrawt</small></div></div></section>'''
open('planche.html','w',encoding='utf-8').write(f'''<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@500;700&family=Noto+Kufi+Arabic:wght@600&family=Noto+Sans+Tifinagh&display=block">
<style>*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1390px;padding:48px;background:#f4f1e8;color:#12312b;font-family:"Aptos Narrow","Archivo Narrow","Noto Kufi Arabic","Noto Sans Tifinagh",sans-serif}}
h1{{font-size:50px;color:{V}}}header p{{font-size:27px;margin:4px 0 26px;color:#41554f}}section{{background:#fff;border-radius:28px;padding:30px 34px;margin-bottom:24px}}
.t{{display:flex;gap:20px;align-items:center}}.t b{{width:58px;height:58px;border-radius:50%;background:{O};color:#2a2000;font-size:34px;display:grid;place-items:center}}h2{{font-size:34px}}.t p{{font-size:25px;color:#41554f}}
.r{{display:flex;justify-content:space-between;align-items:center;margin-top:20px}}.mot{{display:flex;align-items:center;gap:30px}}.mot svg{{width:210px;height:210px}}.mot div{{display:grid}}
.lat{{font-size:92px;font-weight:700;line-height:1;color:{V}}}.ar{{font-size:40px;line-height:1.6;text-align:left}}.tz{{font-size:32px;color:#8a6200}}
.app{{text-align:center}}.app svg{{width:170px;height:170px;border-radius:38px;display:block}}.app small{{font-size:25px}}</style>
<header><h1>Tagrawt : 3 pistes de logo</h1><p>« Tagrawt » = la commune, l’assemblée, en amazighe</p></header>{cards}''')
