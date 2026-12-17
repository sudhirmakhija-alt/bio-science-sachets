"""Build the ingredient figure set (Deep Forest) for the site.

Leaf figures: real leaf render fading into the exact PubChem molecule (compose.figure).
Molecule-only figures: exact molecule(s) on a lab plate, used where the spec does not
confirm a plant source. Writes SVG strings (leaf referenced as __LEAF__) plus leaf WebPs
into src/assets/figures/, and a manifest the React component reads.
"""
import os, re, json, sys
import mol, compose
from PIL import Image

HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(HERE,'..','..','src','assets','figures')
INK='#F2EFE8'; MONO="'IBM Plex Mono',ui-monospace,monospace"

def fsub(text):
    """Subscript atom counts in the molecular formula only (the first token), never in weights or CIDs."""
    head,sep,rest=text.partition(' ')
    head=re.sub(r'(?<=[A-Za-z])(\d+)',lambda m:f'<tspan baseline-shift="sub" font-size="9">{m.group(1)}</tspan>',head)
    return head+sep+rest

def best_rot(sdf):
    return max(range(0,180,5),key=lambda r:(lambda b:b[1]/max(b[2],1))(mol.svg(sdf,rot=r)))

def T(x,y,txt,size=12,op=1,anchor='start',ls='.06em'):
    return f'<text x="{x}" y="{y}" font-family="{MONO}" font-size="{size}" font-weight="500" fill="{INK}" fill-opacity="{op}" text-anchor="{anchor}" letter-spacing="{ls}">{txt}</text>'

def plate(key, mols, fig, name, lines, W=1200, H=600):
    gid=f'p{key}'
    reg=lambda x,y:f'<path d="M{x-7},{y} h14 M{x},{y-7} v14" stroke="{INK}" stroke-opacity=".35" stroke-width="1"/>'
    # molecule area
    wide = len(mols)==1 and (lambda b:b[1]/b[2])(mol.svg(mols[0][0],rot=mols[0][1]))>4
    ax,ay,aw,ah=(48,110,W-96,300) if wide else (470,96,690,390)
    parts=[]; n=len(mols)
    for i,(sdf,rot,tag) in enumerate(mols):
        _,mw,mh=mol.svg(sdf,rot=rot)
        cy0=ay+i*ah/n; ch=ah/n-(18 if tag else 0)
        # scale the bond length, not the drawing, so line weight and label size stay constant
        sc=min(aw/mw,ch/mh,3.0); body,mw,mh=mol.svg(sdf,rot=rot,scale=24*sc,ink=INK,fs=12.5 if sc>2 else 11.5,lw=1.6 if sc>2 else 1.5)
        x=ax+(aw-mw)/2; y=cy0+(ch-mh)/2+(18 if tag else 0)
        if tag: parts.append(T(ax,cy0+12,tag,11,.55))
        parts.append(f'<g transform="translate({x:.1f},{y:.1f})">{body}</g>')
    tx,ty=(48,470) if wide else (48,330)
    info=[T(48,52,fig,12,.6), T(tx,ty,name,15,1,ls='.01em')]
    for k,l in enumerate(lines): info.append(T(tx,ty+26+k*24,l,12,.7))
    return f'''<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{re.sub('<[^>]+>','',name)}">
<defs><pattern id="g{gid}" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="rgba(242,239,232,.06)" stroke-width="1"/></pattern></defs>
<rect width="{W}" height="{H}" fill="url(#g{gid})"/>
{reg(ax-10,ay-14)}{reg(ax+aw+10,ay-14)}{reg(ax-10,ay+ah+14)}{reg(ax+aw+10,ay+ah+14)}
{''.join(parts)}{''.join(info)}
<line x1="24" y1="24" x2="{W-24}" y2="24" stroke="{INK}" stroke-opacity=".12"/>
</svg>'''

P=lambda n:os.path.join(HERE,'pubchem',n+'.sdf')
LEAF=lambda n:os.path.join(HERE,'leaves',n)
FIGS=[
 # product, key, chip, kind
 ('joint','akba','Boswellia',dict(leaf='leaf-bos.png',sdf='akba',rot=0,fig='FIG. 01 · BOSWELLIA SERRATA LEAF → AKBA',
   name='3-O-acetyl-11-keto-β-boswellic acid (AKBA)',formula='C32H48O5 · 512.7 g/mol · PubChem CID 11168203',
   dose='JOINT BALANCE+ · 260 mg extract, NLT 30% AKBA, per sachet')),
 ('joint','gph','Undenatured Type II Collagen',dict(mols=[('gph',None,None)],fig='FIG. 02 · UNDENATURED TYPE II COLLAGEN · REPEATING UNIT',
   name="Gly-Pro-Hyp, collagen's most common triplet",lines=['C12H19N3O5 · 285.3 g/mol · PubChem CID 11778669',
   'JOINT BALANCE+ · 60 mg per sachet','Undenatured type II collagen · chicken sternum cartilage'])),
 ('joint','epadha','EPA + DHA',dict(mols=[('epa-ee',None,'EPA ETHYL ESTER · C22H34O2'),('dha-ee',None,'DHA ETHYL ESTER · C24H36O2')],
   fig='FIG. 03 · OMEGA-3 · EPA AND DHA',name='EPA and DHA, as ethyl esters',
   lines=['CID 9831415 · CID 9831416','JOINT BALANCE+ · 1,000 mg fish oil powder','170 mg EPA + DHA per sachet'])),
 ('joint','astax','Astaxanthin',dict(mols=[('astaxanthin',None,None)],fig='FIG. 04 · CAROTENOID',
   name='Astaxanthin',lines=['C40H52O4 · 596.8 g/mol · PubChem CID 5281224','JOINT BALANCE+ · 2 mg per sachet'])),
 ('gut','gingerol','Ginger',dict(leaf='leaf-ginger.png',sdf='gingerol',rot=None,fig='FIG. 05 · ZINGIBER OFFICINALE LEAF → 6-GINGEROL',
   name="6-Gingerol, ginger's principal pungent compound",formula='C17H26O4 · 294.4 g/mol · PubChem CID 442793',
   dose='GUT BALANCE+ · 20 mg ginger extract per sachet')),
 ('gut','glutamine','L-Glutamine',dict(mols=[('glutamine',None,None)],fig='FIG. 06 · AMINO ACID',
   name='L-Glutamine',lines=['C5H10N2O3 · 146.1 g/mol · PubChem CID 5961','GUT BALANCE+ · 408 mg per sachet'])),
 ('gut','inulin','Inulin',dict(mols=[('nystose',None,None)],fig='FIG. 07 · PREBIOTIC FIBRE',
   name='Inulin-type fructan, shown as nystose',lines=['C24H42O21 · 666.6 g/mol · PubChem CID 166775',
   'GUT BALANCE+ · 260 mg inulin per sachet','Fructose units in a β(2→1) chain'])),
 ('vital','curcumin','Turmeric',dict(leaf='leaf-tur.png',sdf='curcumin',rot=120,fig='FIG. 08 · CURCUMA LONGA LEAF → CURCUMIN',
   name='Curcumin',formula='C21H20O6 · 368.4 g/mol · PubChem CID 969516',dose='VITAL BALANCE+ · 220 mg turmeric BCM-95 per sachet')),
 ('vital','piperine','Black pepper',dict(leaf='leaf-pepper.png',sdf='piperine',rot=0,fig='FIG. 09 · PIPER NIGRUM LEAF → PIPERINE',
   name='Piperine',formula='C17H19NO3 · 285.3 g/mol · PubChem CID 638024',dose='VITAL BALANCE+ · 5 mg black pepper oleoresin per sachet')),
 ('vital','taurine','Taurine',dict(mols=[('taurine',None,None)],fig='FIG. 10 · AMINO SULFONIC ACID',
   name='Taurine',lines=['C2H7NO3S · 125.1 g/mol · PubChem CID 1123','VITAL BALANCE+ · 100 mg per sachet'])),
 ('vital','coq10','CoQ10',dict(mols=[('coq10',None,None)],fig='FIG. 11 · COENZYME',
   name='Coenzyme Q10 (ubiquinone)',lines=['C59H90O4 · 863.3 g/mol · PubChem CID 5281915','VITAL BALANCE+ · 15 mg per sachet'])),
]

def build(preview=False):
    os.makedirs(OUT,exist_ok=True); manifest=[]; svgs={}
    for product,key,chip,d in FIGS:
        if 'leaf' in d:
            rot=d['rot'] if d['rot'] is not None else best_rot(P(d['sdf']))
            labels=dict(aria=f"{d['name']}",fig=d['fig'],name=d['name'],formula=fsub(d['formula']),dose=d['dose'])
            href=None if preview else '__LEAF__'
            svg=compose.figure(key,LEAF(d['leaf']),P(d['sdf']),rot,labels,dark=True,leaf_href=href)
            if not preview:
                im=compose.leaf_rgba(LEAF(d['leaf'])); im.thumbnail((900,900),Image.LANCZOS)
                im.save(os.path.join(OUT,f'leaf-{key}.webp'),'WEBP',quality=84,method=6)
        else:
            mols=[(P(n),best_rot(P(n)) if r is None else r,t) for n,r,t in d['mols']]
            lines=[fsub(l) if 'g/mol' in l else l for l in d['lines']]
            svg=plate(key,mols,d['fig'],d['name'],lines)
        svgs[key]=svg
        if not preview: open(os.path.join(OUT,f'{key}.svg'),'w').write(svg)
        manifest.append(dict(product=product,key=key,chip=chip,leaf='leaf' in d))
    if not preview: open(os.path.join(OUT,'manifest.json'),'w').write(json.dumps(manifest,indent=1))
    return svgs,manifest



# ── Portrait (mobile) layout ────────────────────────────────────────────────
# A 400-wide viewBox renders near 1:1 on a phone, so 11px labels stay readable.
def wrap(text, width_chars):
    words, lines, cur = text.split(' '), [], ''
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) > width_chars and cur:
            lines.append(cur); cur = w
        else:
            cur = f'{cur} {w}' if cur else w
    if cur: lines.append(cur)
    return lines

def fit_rot(sdf, bw, bh):
    """Rotation that lets the molecule fill the box largest, not just the widest one."""
    def sc(r):
        _, w, h = mol.svg(sdf, rot=r); return min(bw / w, bh / h)
    return max(range(0, 180, 5), key=sc)

def portrait(key, d, W=400):
    import numpy as np
    gid = f'{key}m'; pieces = []
    leaf = 'leaf' in d
    mbx, mby, mbw, mbh = (24, 215, 352, 235) if leaf else (24, 70, 352, 330)
    mols = [(P(d['sdf']), None, None)] if leaf else [(P(n), None, t) for n, _, t in d['mols']]
    n = len(mols); atoms_abs = []
    for i, (sdf, _, tag) in enumerate(mols):
        cy0 = mby + i * mbh / n; ch = mbh / n - (16 if tag else 0)
        rot = fit_rot(sdf, mbw, ch)
        _, mw, mh = mol.svg(sdf, rot=rot)
        sc = min(mbw / mw, ch / mh, 2.4)
        body, mw, mh = mol.svg(sdf, rot=rot, scale=24 * sc, ink=INK, fs=11, lw=1.4)
        x = mbx + (mbw - mw) / 2; y = cy0 + (ch - mh) / 2 + (16 if tag else 0)
        if tag: pieces.append(T(mbx, cy0 + 11, tag, 9.5, .55))
        pieces.append(f'<g transform="translate({x:.1f},{y:.1f})">{body}</g>')
        lab = mol.svg.last['labelled']
        atoms_abs += [(x + px, y + py) for k, (px, py) in mol.svg.last['P'].items() if k not in lab]
    defs = f'<pattern id="g{gid}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(242,239,232,.06)" stroke-width="1"/></pattern>'
    leafsvg = ''
    if leaf:
        im = compose.leaf_rgba(LEAF(d['leaf'])); lw_, lh_ = im.size
        bx, by, bw, bh = -6, 34, 270, 190; s = min(bw / lw_, bh / lh_); LW, LH = lw_ * s, lh_ * s; LX, LY = bx, by + (bh - LH) / 2
        tips = sorted([(LX + u * LW, LY + v * LH) for u, v in compose.tip_points(im, 5)], key=lambda p: p[0])
        targets = sorted(atoms_abs, key=lambda p: p[1])[:len(tips)]; targets.sort(key=lambda p: p[0])
        defs += (f'<linearGradient id="fade{gid}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset=".95" stop-color="#000"/></linearGradient>'
                 f'<mask id="m{gid}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fade{gid})"/></mask>'
                 f'<linearGradient id="ln{gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{INK}" stop-opacity="0"/><stop offset=".5" stop-color="{INK}" stop-opacity=".35"/><stop offset="1" stop-color="{INK}" stop-opacity=".8"/></linearGradient>')
        links = []
        for (x1, y1), (x2, y2) in zip(tips, targets):
            links.append(f'<path d="M{x1:.1f},{y1:.1f} C{x1:.1f},{y1+(y2-y1)*.55:.1f} {x2:.1f},{y1+(y2-y1)*.45:.1f} {x2:.1f},{y2:.1f}" stroke="url(#ln{gid})" stroke-width=".9" fill="none"/>'
                         f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="2" fill="{INK}"/>')
        leafsvg = (f'<image href="__LEAF__" x="{LX:.1f}" y="{LY:.1f}" width="{LW:.1f}" height="{LH:.1f}" mask="url(#m{gid})" preserveAspectRatio="none"/>'
                   + ''.join(links))
    # labels, wrapped to the narrow width
    y = mby + mbh + 40
    lab = []
    for ln in wrap(re.sub('<[^>]+>', '', d['name']), 38):
        lab.append(T(24, y, ln, 14, 1, ls='.01em')); y += 20
    y += 4
    info = ([d['formula'], d['dose']] if leaf else d['lines'])
    for i, l in enumerate(info):
        plain = re.sub('<[^>]+>', '', l)
        for j, ln in enumerate(wrap(plain, 50)):
            txt = fsub(ln) if (j == 0 and 'g/mol' in plain) else ln
            lab.append(T(24, y, txt, 10.5, .7)); y += 17
    H = y + 14
    reg = lambda x, yy: f'<path d="M{x-6},{yy} h12 M{x},{yy-6} v12" stroke="{INK}" stroke-opacity=".35" stroke-width="1"/>'
    head = ''.join(T(24, 22 + k * 14, ln, 9.5, .6) for k, ln in enumerate(wrap(d['fig'], 52)))
    return (f'<svg viewBox="0 0 {W} {H:.0f}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{re.sub("<[^>]+>", "", d["name"])}">'
            f'<defs>{defs}</defs><rect width="{W}" height="{H:.0f}" fill="url(#g{gid})"/>'
            f'{leafsvg}{"".join(pieces)}'
            f'{reg(mbx-6, mby-10)}{reg(mbx+mbw+6, mby-10)}{reg(mbx-6, mby+mbh+10)}{reg(mbx+mbw+6, mby+mbh+10)}'
            f'{head}{"".join(lab)}</svg>')

def build_portraits():
    for product, key, chip, d in FIGS:
        open(os.path.join(OUT, f'{key}.m.svg'), 'w').write(portrait(key, d))
    print('built', len(FIGS), 'portrait figures')


if __name__=='__main__':
    build(); build_portraits(); print('built into',os.path.normpath(OUT))
