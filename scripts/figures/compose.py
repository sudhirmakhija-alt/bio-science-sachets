import math, base64, io, sys
from PIL import Image
import numpy as np
import mol
import os
HERE=os.path.dirname(os.path.abspath(__file__))

def leaf_rgba(path):
    """Cut the leaf out of a white-background render by colour, not brightness.
    Grey drop shadows have almost no chroma, so they fall away; glossy highlights inside the
    leaf are kept by filling every hole that is not connected to the border."""
    from PIL import ImageFilter, ImageDraw
    im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(int)
    chroma=a.max(axis=2)-a.min(axis=2)
    minc=a.min(axis=2)
    pale=(minc>150)&(chroma<55)        # shadow rim and paper: bright and barely tinted
    m=Image.fromarray((((chroma>18)&~pale)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    # flood the background from the border; whatever it cannot reach is leaf
    pad=Image.new('L',(m.width+2,m.height+2),0); pad.paste(m,(1,1))
    ImageDraw.floodfill(pad,(0,0),128)
    arr=np.asarray(pad)[1:-1,1:-1]
    # Enclosed non-leaf pixels: small specks are glossy highlights (keep as leaf); large areas
    # are white background trapped between leaflets (make transparent). Opening by k px removes
    # the specks; growing the survivors back inside the hole mask restores the large gaps' shape.
    holes=Image.fromarray(np.where(arr==0,255,0).astype(np.uint8))
    big=holes.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(19))
    big=np.minimum(np.asarray(big),np.asarray(holes))
    leaf=np.where((arr==255)|((arr==0)&(big==0)),255,0).astype(np.uint8)
    alpha=Image.fromarray(leaf).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.0))
    out=im.convert('RGBA'); out.putalpha(alpha)
    bb=out.getbbox(); return out.crop(bb)

def b64img(im,q=86):
    b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()

def tip_points(im,k=6):
    a=np.asarray(im)[:,:,3]>60; ys,xs=np.nonzero(a); h,w=a.shape
    # leaf axis: bottom-left -> top-right. project onto (1,-1)
    proj=(xs/w)-(ys/h); hi=np.quantile(proj,0.80)
    sel=proj>=hi; X,Y=xs[sel],ys[sel]
    # spread perpendicular to the axis: (1,1) direction
    perp=(X/w)+(Y/h); order=np.argsort(perp); pts=[]
    for q in np.linspace(0.08,0.92,k):
        i=order[int(q*(len(order)-1))]; pts.append((X[i]/w,Y[i]/h))
    return pts

def figure(kind, leaf_path, sdf, rot, labels, dark=False, W=1200, H=600, leaf_href=None):
    ink='#F2EFE8' if dark else '#1C2B1E'; sub='rgba(242,239,232,.55)' if dark else 'rgba(28,43,30,.55)'
    grid='rgba(242,239,232,.06)' if dark else 'rgba(28,43,30,.06)'
    leaf=leaf_rgba(leaf_path); lw_,lh_=leaf.size
    # leaf box
    bx,by,bw,bh=24,60,600,500; s=min(bw/lw_,bh/lh_); LW,LH=lw_*s,lh_*s; LX,LY=bx,by+(bh-LH)/2
    leaf_small=leaf.copy(); leaf_small.thumbnail((900,900),Image.LANCZOS)
    tips=[(LX+u*LW,LY+v*LH) for u,v in tip_points(leaf)]
    # molecule
    body,mw,mh=mol.svg(sdf,rot=rot,ink=ink,fs=10.5,lw=1.4)
    P=mol.svg.last['P']
    mbx,mby,mbw,mbh=640,120,520,330; ms=min(mbw/mw,mbh/mh); MX=mbx+(mbw-mw*ms)/2; MY=mby+(mbh-mh*ms)/2
    lab=mol.svg.last.get('labelled',set())
    atoms=sorted([kv for kv in P.items() if kv[0] not in lab],key=lambda kv:kv[1][0])  # leftmost carbons first
    targets=[(MX+x*ms,MY+y*ms) for _,(x,y) in atoms[:len(tips)]]
    targets.sort(key=lambda p:p[1]); tips.sort(key=lambda p:p[1])
    gid=f'{kind}{"d" if dark else "l"}'
    links=[]
    for (x1,y1),(x2,y2) in zip(tips,targets):
        cx1,cx2=x1+(x2-x1)*.45,x1+(x2-x1)*.6
        links.append(f'<path d="M{x1:.1f},{y1:.1f} C{cx1:.1f},{y1:.1f} {cx2:.1f},{y2:.1f} {x2:.1f},{y2:.1f}" stroke="url(#ln{gid})" stroke-width="1" fill="none"/>')
        for t in (.35,.55,.75):
            px=(1-t)**3*x1+3*(1-t)**2*t*cx1+3*(1-t)*t*t*cx2+t**3*x2; py=(1-t)**3*y1+3*(1-t)**2*t*y1+3*(1-t)*t*t*y2+t**3*y2
            links.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{1.2+t*1.2:.1f}" fill="{ink}" fill-opacity="{.15+t*.5:.2f}"/>')
        links.append(f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="2.4" fill="{ink}"/>')
    mono="'IBM Plex Mono',ui-monospace,monospace"
    def T(x,y,txt,size=12,op=1,anchor='start',weight=500,ls='.06em'):
        return f'<text x="{x}" y="{y}" font-family="{mono}" font-size="{size}" font-weight="{weight}" fill="{ink}" fill-opacity="{op}" text-anchor="{anchor}" letter-spacing="{ls}">{txt}</text>'
    reg=lambda x,y:f'<path d="M{x-7},{y} h14 M{x},{y-7} v14" stroke="{ink}" stroke-opacity=".35" stroke-width="1"/>'
    svg=f'''<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{labels['aria']}">
<defs>
 <pattern id="g{gid}" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="{grid}" stroke-width="1"/></pattern>
 <linearGradient id="fade{gid}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".52" stop-color="#fff"/><stop offset=".92" stop-color="#000"/></linearGradient>
 <mask id="m{gid}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fade{gid})"/></mask>
 <linearGradient id="ln{gid}" x1="0" x2="1"><stop offset="0" stop-color="{ink}" stop-opacity="0"/><stop offset=".5" stop-color="{ink}" stop-opacity=".35"/><stop offset="1" stop-color="{ink}" stop-opacity=".8"/></linearGradient>
 <linearGradient id="gm{gid}" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient>
 <mask id="gridm{gid}"><rect x="540" y="0" width="660" height="{H}" fill="url(#gm{gid})"/></mask>
</defs>
<rect x="540" y="0" width="660" height="{H}" fill="url(#g{gid})" mask="url(#gridm{gid})"/>
<image href="{leaf_href or b64img(leaf_small)}" x="{LX:.1f}" y="{LY:.1f}" width="{LW:.1f}" height="{LH:.1f}" mask="url(#m{gid})" preserveAspectRatio="none"/>
{''.join(links)}
<g transform="translate({MX:.1f},{MY:.1f}) scale({ms:.4f})">{body}</g>
{reg(660,96)}{reg(1150,96)}{reg(660,486)}{reg(1150,486)}
{T(660,52,labels['fig'],12,.6)}
{T(660,520,labels['name'],15,1,weight=500,ls='.01em')}
{T(660,544,labels['formula'],12,.7)}
{T(660,568,labels['dose'],12,.7)}
<line x1="24" y1="24" x2="{W-24}" y2="24" stroke="{ink}" stroke-opacity=".12"/>
</svg>'''
    return svg

SUB=lambda n:f'<tspan baseline-shift="sub" font-size="9">{n}</tspan>'
FIGS={
 'akba':dict(leaf='leaf-bos.png',sdf='akba.sdf',rot=0,labels=dict(aria='A Boswellia serrata leaf dissolving into the molecular structure of AKBA',
   fig='FIG. 01 · BOSWELLIA SERRATA LEAF → AKBA',name='3-O-acetyl-11-keto-β-boswellic acid (AKBA)',
   formula=f'C{SUB(32)}H{SUB(48)}O{SUB(5)} · 512.7 g/mol · PubChem CID 11168203',dose='JOINT BALANCE+ · 260 mg extract, NLT 30% AKBA, per sachet')),
 'curcumin':dict(leaf='leaf-tur.png',sdf='curcumin.sdf',rot=120,labels=dict(aria='A turmeric leaf dissolving into the molecular structure of curcumin',
   fig='FIG. 02 · CURCUMA LONGA LEAF → CURCUMIN',name='Curcumin',
   formula=f'C{SUB(21)}H{SUB(20)}O{SUB(6)} · 368.4 g/mol · PubChem CID 969516',dose='VITAL BALANCE+ · 220 mg turmeric BCM-95 per sachet')),
}
def build(kind,dark=False):
    f=FIGS[kind]; return figure(kind,f'{HERE}/leaves/{f["leaf"]}',f'{HERE}/pubchem/{f["sdf"]}',f['rot'],f['labels'],dark)
