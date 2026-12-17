# Draws design/home-street.svg. One unit is about one metre; north is up.
import math, os
S, W, H = 12, 126, 70
B = { # buildings: x, y, w, h, color, name, note
 'grocer': (2,5,16,15,'#c9b6c9','Corner grocer','boarded, side door open'),
 'home':   (21,5,20,15,'#f0c27a','YOUR BUILDING','3 floors, roof you can reach'),
 'laundry':(57,7,13,13,'#c9b6c9','Laundromat','open, lights still work'),
 'flats':  (73,5,20,15,'#c9b6c9','Flats','June lives up the fire escape'),
 'chemist':(109,5,15,15,'#c9b6c9','Halden Chemist','locked, needs a key'),
 'garage': (66,42,26,10,'#c9b6c9','Repair garage','Teo’s, shut until stage 2'),
 'noodle': (109,42,15,14,'#c9b6c9','LAST BOWL','noodle bar, yours to fix up') }
DOORS = {'grocer':(18,15),'home':(30,20),'home side':(41,14),'laundry':(63,20),'flats':(75.6,20),'chemist':(116,20),'garage':(79,52),'noodle':(117,56)}
COURT = (32,43,30,17); GARDEN = (41,7,16,13); CROSS = [(44,24,5,10),(90,24,3,10),(96,20.5,10,3),(96,34.5,10,3)]
TREES = [(5.5,44,3,'m'),(20,43.5,3,'o'),(5.5,61,3.2,'o'),(21.5,63,3,'m'),(13,64.5,2.6,'m'),(23.5,52,2.5,'v'), (29,36.2,2.3,'o'),(56,36.2,2.3,'m'),(70,36.2,2.3,'o'),(84,36.2,2.3,'m'),(54,9.8,1.8,'o'),(120,36.2,2.3,'v')]
CARS = [(33,25.3,0,'#a9c6dc','Your pickup'),(61,25.3,0,'#d9c79c','Beige Passat-alike (battery)'),(62,32.7,0,'#7f9a7a','Sportage-alike (touchy alarm)'),(78,32.7,0,'#e8e2da','Delivery van'),(81,57.5,0,'#ef7d2d','Early ’70s Targa-alike, half covered'),(112,22.4,-24,'#d8323a','NSX-alike, terribly parked'),(98.5,47,90,'#8a6f9a','Estate car')]
PLANTS = [(13,52,'fountain'),(19.5,8,'alley drain'),(69.2,21,'warm dryer vent'),(60.6,59,'court corner'),(56,18.6,'compost'),(89,62,'oil patch'),(15,37,'under the bus bench'),(3.5,21,'spoiled fruit')]
LOST = [(21.6,36.3,'Rosa, waiting for the 9'),(60,22,'Man waiting on his washing'),(17,57.6,'Dog walker, empty lead'),(119.5,21.8,'Someone with a prescription'),(113,57.2,'The one who wipes the window')]
BEDS = [(44,11.5),(48,11.5),(44,14.5),(48,14.5),(44,17.2),(51.5,17.2)]
bad=[]
def hit(c,r): x,y,q=c[:3]; a,b,w,h=r; return math.hypot(x-max(a,min(x,a+w)), y-max(b,min(y,b+h)))<q
for t in TREES:
  for n,b in B.items():
    if hit(t,b[:4]): bad.append(('tree on',n,t))
  if hit(t,COURT): bad.append(('tree on court',t))
  for c in CROSS:
    if hit(t,c): bad.append(('tree on crossing',t))
  for n,d in DOORS.items():
    if math.hypot(t[0]-d[0],t[1]-d[1])<t[2]+1.5: bad.append(('tree at door',n))
  for b in BEDS:
    if hit(t,(b[0],b[1],3,1.6)): bad.append(('tree on bed',b))
def foot(c): return (c[0]-1,c[1]-2.3,2,4.6) if c[2]==90 else (c[0]-2.3,c[1]-1,4.6,2)
def over(a,b): return a[0]<b[0]+b[2] and b[0]<a[0]+a[2] and a[1]<b[1]+b[3] and b[1]<a[1]+a[3]
R=[(n,b[:4]) for n,b in B.items()]+[('court',COURT),('garden',GARDEN),('shelter',(11,34.6,8,2.6))]
for i in range(len(R)):
  for j in range(i): 
    if over(R[i][1],R[j][1]): bad.append((R[i][0],R[j][0]))
for c in CARS:
  for n,r in R+[('crossing',c2) for c2 in CROSS]+[('driveway',(92,55,14,6))]:
    if over(foot(c),r): bad.append((c[4],n))
  for n,d in DOORS.items():
    if over(foot(c),(d[0]-1.2,d[1]-1.2,2.4,2.4)): bad.append((c[4],'blocks',n))
for i in range(len(BEDS)):
  for j in range(i):
    if over((*BEDS[i],3,1.6),(*BEDS[j],3,1.6)): bad.append(('beds',i,j))
print('PROBLEMS:',bad or 'none')
o=[]
def rect(x,y,w,h,f,st='none',sw=1,rx=0,ex=''): o.append(f'<rect x="{x*S:.1f}" y="{y*S:.1f}" width="{w*S:.1f}" height="{h*S:.1f}" fill="{f}" stroke="{st}" stroke-width="{sw}" rx="{rx}" {ex}/>')
def circ(x,y,r,f,st='none',sw=1,ex=''): o.append(f'<circle cx="{x*S:.1f}" cy="{y*S:.1f}" r="{r*S:.1f}" fill="{f}" stroke="{st}" stroke-width="{sw}" {ex}/>')
def line(p,c,w=2,ex=''): o.append('<polyline points="'+' '.join(f'{x*S:.1f},{y*S:.1f}' for x,y in p)+f'" fill="none" stroke="{c}" stroke-width="{w}" {ex}/>')
def text(x,y,s,z=13,b=0,c='#2d1b38',a='middle',halo=1):
  h=f' paint-order="stroke" stroke="#fff8f0" stroke-width="3.5" stroke-linejoin="round"' if halo else ''
  o.append(f'<text x="{x*S:.1f}" y="{y*S:.1f}" font-size="{z}" font-weight="{700 if b else 400}" fill="{c}" text-anchor="{a}"{h}>{s}</text>')
rect(0,0,W,H,'#d8cfc0')
rect(0,20,W,18,'#cfc6cf'); rect(93,0,16,H,'#cfc6cf')               # sidewalks
rect(0,24,W,10,'#8f8798'); rect(96,0,10,H,'#8f8798')               # roads
line([(0,29),(96,29)],'#f3dfa8',2,'stroke-dasharray="20 14"'); line([(106,29),(W,29)],'#f3dfa8',2,'stroke-dasharray="20 14"'); line([(101,0),(101,24)],'#f3dfa8',2,'stroke-dasharray="20 14"'); line([(101,34),(101,H)],'#f3dfa8',2,'stroke-dasharray="20 14"')
for x,y,w,h in CROSS:
  if h>w: [rect(x+.2,y+i*1.25+.3,w-.4,.6,'#fff') for i in range(8)]
  else: [rect(x+i*1.25+.3,y+.2,.6,h-.4,'#fff') for i in range(8)]
rect(0,38,28,32,'#cfe0b8'); rect(30,40,34,23,'#dbe3c6'); rect(28,38,2,32,'#e6d9c4'); rect(64,38,29,32,'#c8bfca') ; rect(66,52,27,14,'#b5abb9'); rect(92,55,4,6,'#b5abb9')
line([(14,38),(14,48)],'#eadfc8',20); line([(14,56),(14,57.6),(28,57.6)],'#eadfc8',18); circ(13.5,52,4.6,'#eadfc8'); circ(13.5,52,2.5,'#9ec4cf','#6f8f9c',2)
rect(*GARDEN,'#cdb08d','#6b4a3a',4); 
rect(18,5,3,15,'#b9afbb'); rect(70,5,3,15,'#b9afbb')
rect(*COURT,'#6f93a8','#3c3550',5); x,y,w,h=COURT; m=y+h/2
rect(x+1,y+1,w-2,h-2,'none','#fff',2); line([(x+w/2,y+1),(x+w/2,y+h-1)],'#fff',2); circ(x+w/2,m,1.9,'none','#fff',2)
T0=[(13,69),(47,66.5),(79,69),(117,65),(60,2.4),(116,2.4)]
for e,k in((x+1,1),(x+w-1,-1)):
  rect(min(e,e+5.6*k),m-2.4,5.6,4.8,'#c4586a','#fff',2); circ(e+1*k,m,.5,'#ff8a3c','#2d1b38',2); line([(e+.2*k,m-1),(e+.2*k,m+1)],'#2d1b38',4)
rect(45,42.4,3,1.2,'#fff8f0'); rect(52,41,5,1,'#8a5a45')
for n,(x,y,w,h,f,t,d) in B.items(): rect(x,y,w,h,f,'#4a3a55',3); text(x+w/2,y+h/2-.2,t,16,1,halo=0); text(x+w/2,y+h/2+1.3,d,12,halo=0)
for n,(x,y) in DOORS.items(): side=n in('home side','grocer'); rect(x-(.4 if side else 1),y-(1 if side else .4),.8 if side else 2,2 if side else .8,'#b3263f')
[rect(x,y,3,1.6,'#6b4433','#402617',1.5) for x,y in BEDS]; rect(51.5,12,4,2.8,'#a98464','#402617',1.5); text(53.5,13.8,'Shed',11,halo=0); circ(42.2,11.2,.7,'#5f8fb0','#2d1b38',1.5); rect(48,19.6,2.4,.9,'#fff8f0')
line([(80,20.6),(80,23)],'#2d1b38',4); rect(79,19.6,6,1.2,'#2d1b38')                # fire escape
rect(11,34.6,8,2.6,'#e9f3f5','#2d1b38',2.5); rect(12,36.3,6,.6,'#8a5a45'); circ(20,35,.35,'#2d1b38'); rect(8,32,14,2,'#a98f4e'); text(15,33.5,'BUS BAY',11,1,'#fff8f0',halo=0)
for x,y,w,h in((0,25,1.2,8),(124.8,25,1.2,8),(97,0,8,1.2),(97,68.8,8,1.2)): rect(x,y,w,h,'#ef7d2d','#fff',2)
for x,y in((24,23.2),(52,23.2),(87,23.2),(37,34.8),(75,34.8),(108,23.2),(94.5,44)): circ(x,y,.5,'#ffd84d','#2d1b38',1.5)
for x,y,r,c in TREES: f={'m':'#d93a6e','o':'#ee7b33','v':'#a24fb0'}[c]; circ(x,y,r,f,'#7a1f45',1.5,'fill-opacity=".62"'); circ(x,y,.45,'#2d1b38')
for x,y,a,c,n in CARS: o.append(f'<g transform="translate({x*S:.1f} {y*S:.1f}) rotate({a})"><rect x="{-2.3*S:.1f}" y="{-S:.1f}" width="{4.6*S:.1f}" height="{2*S}" rx="7" fill="{c}" stroke="#2d1b38" stroke-width="2"/><rect x="{-.9*S:.1f}" y="{-.75*S:.1f}" width="{2*S}" height="{1.5*S}" rx="3" fill="#2d1b38" opacity=".35"/></g>')
trail=[(47,51.5),(46.5,43),(46.5,35.5),(46.5,22.6),(72,22.6),(80,22.6),(80,20.6)]; line(trail,'#fff',7); line(trail,'#0f8f9c',3.5,'stroke-dasharray="9 7"')
for x,y,n in LOST: circ(x,y,.75,'#1fb8a6','#0c4a46',2.5)
for i,(x,y,n) in enumerate(PLANTS): circ(x,y,.85,'#fff','#7b2fa0',2.5); text(x,y+.42,str(i+1),12,1,'#7b2fa0',halo=0)
circ(30,21.6,.9,'#2d1b38','#ffb866',3)
T=lambda x,y,s,a='middle',z=13,b=0: text(x,y,s,z,b,a=a)
T(30,23.6,'You start here',b=1); T(43.6,6.3,'Garden beside the house: six beds, barrel, fence','start'); T(49.2,21.7,'Gate',z=12); T(86,22.2,'Fire escape','start',12)
T(19.5,3.9,'Alley',z=12); T(71.5,3.9,'Alley',z=12); T(4,27.6,'ALDER STREET','start',14,1); T(101,11,'QUINCE ST',z=14,b=1)
T(14,40.6,'SMALL PARK',b=1,z=15); T(13.5,48.9,'Dry fountain',z=12); T(8,36.2,'Shelter',z=12); T(47,48,'BASKETBALL COURT',b=1,z=15); T(47,56.5,'June is drawing here',z=13); T(49.8,42,'Gate',z=12); T(59.3,41.9,'Bench',z=12)
T(79,65,'Garage yard',b=1); T(94,53.8,'Driveway',z=12); T(79,40.6,'June’s mural on the back wall',z=12)
T(33,27.5,CARS[0][4],z=12); T(63,27.5,CARS[1][4],z=12); T(60.5,31.3,CARS[2][4],z=12); T(78,31.3,CARS[3][4],z=12); T(80,60,CARS[4][4],z=12); T(112,27.2,CARS[5][4],z=12); T(101,50.6,CARS[6][4],z=12)
T(23,39.6,LOST[0][2],'middle',12); T(59,23.6,LOST[1][2],z=12); T(17.5,60,LOST[2][2],z=12); T(117,25.6,LOST[3][2],z=12); T(117,59.2,LOST[4][2],z=12)
T(2,31.6,'Road blocked','start',11); T(124,31.6,'Road blocked','end',11); T(101,2.6,'Blocked',z=11); T(101,68,'Blocked',z=11)
[T(a,b,'More city here in stage 2',z=12) for a,b in T0[1:2]+T0[3:]]
body='\n'.join(o); o.clear(); y=H+2.2
text(2,y,'Key',16,1,a='start',halo=0)
items=[('tree','Tree and how far its branches reach'),('lost','One of the lost, with a habit'),('plant','Strange plant (numbers)'),('door','Door'),('trail','June’s chalk trail'),('lamp','Street lamp')]
for i,(k,s) in enumerate(items):
  x=7+i*20+(5 if i else 0)-(i*1.2)
  if k=='tree': circ(x,y-.4,.9,'#d93a6e','#7a1f45',1.5,'fill-opacity=".62"')
  if k=='lost': circ(x,y-.4,.75,'#1fb8a6','#0c4a46',2.5)
  if k=='plant': circ(x,y-.4,.85,'#fff','#7b2fa0',2.5)
  if k=='door': rect(x-1,y-.8,2,.8,'#b3263f')
  if k=='trail': line([(x-1.4,y-.4),(x+1.2,y-.4)],'#0f8f9c',3.5,'stroke-dasharray="9 7"')
  if k=='lamp': circ(x,y-.4,.5,'#ffd84d','#2d1b38',1.5)
  text(x+1.7,y,s,13,a='start',halo=0)
text(2,y+2.2,'Strange plants:  '+'   ·   '.join(f'{i+1} {p[2]}' for i,p in enumerate(PLANTS)),13,a='start',halo=0)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*S} {(H+6)*S}" width="{W*S}" height="{(H+6)*S}" font-family="Trebuchet MS, Segoe UI, sans-serif"><rect width="100%" height="100%" fill="#fff8f0"/>{body}{chr(10).join(o)}</svg>'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'home-street.svg'),'w',encoding='utf-8').write(svg)
