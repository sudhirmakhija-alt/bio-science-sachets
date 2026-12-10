import math
from collections import defaultdict, deque

def parse(path):
    L=open(path).read().split('\n')
    na,nb=int(L[3][:3]),int(L[3][3:6])
    atoms=[]
    for l in L[4:4+na]:
        x,y=float(l[:10]),float(l[10:20]); atoms.append((x,y,l[31:34].strip()))
    bonds=[]
    for l in L[4+na:4+na+nb]:
        a,b,o,s=int(l[:3])-1,int(l[3:6])-1,int(l[6:9]),int(l[9:12]); bonds.append((a,b,o,s))
    return atoms,bonds

def svg(path, rot=0, scale=24, ink="currentColor", lw=1.35, font="'IBM Plex Mono',ui-monospace,monospace", fs=10.5, pad=14):
    atoms,bonds=parse(path)
    hcount=defaultdict(int); heavy=[i for i,a in enumerate(atoms) if a[2]!='H']
    adj=defaultdict(list); hb=[]
    for a,b,o,s in bonds:
        if atoms[a][2]=='H' or atoms[b][2]=='H':
            h,o_ = (a,b) if atoms[a][2]=='H' else (b,a); hcount[o_]+=1; continue
        hb.append((a,b,o,s)); adj[a].append(b); adj[b].append(a)
    ca,sa_=math.cos(math.radians(rot)),math.sin(math.radians(rot))
    P={i:((atoms[i][0]*ca-atoms[i][1]*sa_)*scale,-(atoms[i][0]*sa_+atoms[i][1]*ca)*scale) for i in heavy}
    xs=[p[0] for p in P.values()]; ys=[p[1] for p in P.values()]
    ox,oy=min(xs)-pad,min(ys)-pad; W,H=max(xs)-min(xs)+2*pad,max(ys)-min(ys)+2*pad
    P={i:(x-ox,y-oy) for i,(x,y) in P.items()}
    labelled={i for i in heavy if atoms[i][2]!='C'}
    def ring_center(a,b):
        # shortest path a->b not using the a-b bond => ring
        prev={a:None}; q=deque([a])
        while q:
            u=q.popleft()
            for v in adj[u]:
                if (u==a and v==b) or v in prev: continue
                prev[v]=u; q.append(v)
            if b in prev: break
        if b not in prev: return None
        ring=[]; u=b
        while u is not None: ring.append(u); u=prev[u]
        if len(ring)>8: return None
        return (sum(P[i][0] for i in ring)/len(ring), sum(P[i][1] for i in ring)/len(ring))
    out=[]
    f=lambda v:f"{v:.2f}"
    for a,b,o,s in hb:
        (x1,y1),(x2,y2)=P[a],P[b]; dx,dy=x2-x1,y2-y1; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=-uy,ux
        sa=7 if a in labelled else 0; sb=7 if b in labelled else 0
        X1,Y1,X2,Y2=x1+ux*sa,y1+uy*sa,x2-ux*sb,y2-uy*sb
        if s==1:   # wedge
            w=3.2; out.append(f'<path d="M{f(X1)},{f(Y1)} L{f(X2+nx*w)},{f(Y2+ny*w)} L{f(X2-nx*w)},{f(Y2-ny*w)} Z" fill="{ink}" stroke="none"/>')
            continue
        if s==6:   # hash
            n=6
            for k in range(1,n+1):
                t=k/n; w=3.2*t; cx,cy=X1+(X2-X1)*t,Y1+(Y2-Y1)*t
                out.append(f'<line x1="{f(cx+nx*w)}" y1="{f(cy+ny*w)}" x2="{f(cx-nx*w)}" y2="{f(cy-ny*w)}"/>')
            continue
        out.append(f'<line x1="{f(X1)}" y1="{f(Y1)}" x2="{f(X2)}" y2="{f(Y2)}"/>')
        if o>=2:
            rc=ring_center(a,b); g=3.6
            if rc:
                side=1 if (rc[0]-(x1+x2)/2)*nx+(rc[1]-(y1+y2)/2)*ny>0 else -1
                sh=0.16*L
                out.append(f'<line x1="{f(X1+ux*sh+nx*g*side)}" y1="{f(Y1+uy*sh+ny*g*side)}" x2="{f(X2-ux*sh+nx*g*side)}" y2="{f(Y2-uy*sh+ny*g*side)}"/>')
            else:
                # exocyclic: offset toward the side away from the carbon's other neighbours
                c = a if atoms[a][2]=='C' else b
                others=[v for v in adj[c] if v not in (a,b)]
                side=1
                if others:
                    mx=sum(P[v][0] for v in others)/len(others)-P[c][0]; my=sum(P[v][1] for v in others)/len(others)-P[c][1]
                    side=-1 if mx*nx+my*ny>0 else 1
                out.append(f'<line x1="{f(X1+nx*g*side)}" y1="{f(Y1+ny*g*side)}" x2="{f(X2+nx*g*side)}" y2="{f(Y2+ny*g*side)}"/>')
    labels=[]
    cw=fs*0.6
    for i in labelled:
        x,y=P[i]; el=atoms[i][2]; h=hcount[i]
        nb=adj[i]; ndx=sum(P[v][0]-x for v in nb)
        sub=lambda n:f'<tspan baseline-shift="sub" font-size="{fs*0.72:.1f}">{n}</tspan>' if n>1 else ''
        if h and ndx<=0:   # hydrogens to the right: OH, NH2
            txt,anchor_x = el+'H'+sub(h), x-cw/2
        elif h:            # hydrogens to the left: HO, H2N
            txt,anchor_x = 'H'+sub(h)+el, x-cw*(1.5+(0.72 if h>1 else 0))
        else: txt,anchor_x = el, x-cw/2
        labels.append(f'<text x="{f(anchor_x)}" y="{f(y+fs*0.36)}">{txt}</text>')
    body=(f'<g fill="none" stroke="{ink}" stroke-width="{lw}" stroke-linecap="round" stroke-linejoin="round">'+''.join(out)+'</g>'
          f'<g fill="{ink}" font-family="{font}" font-size="{fs}" font-weight="500">'+''.join(labels)+'</g>')
    svg.last={'P':P,'adj':adj,'labelled':labelled}
    return body,W,H
