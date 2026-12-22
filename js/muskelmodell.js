// 3D-Muskelmodell für die Gymtracker-App. THREE (0.160) wird übergeben.
// Automatisch aus der Seite "Muskelsystem in 3D" erzeugt. Benutzung: README-muskelmodell.md
export const MUSCLES=[
{"id": "sternocleidomastoideus", "la": "Sternocleidomastoideus", "de": "Großer Kopfwender", "region": "Hals", "fn": "Dreht den Kopf zur Gegenseite und neigt ihn."},
{"id": "sternohyoideus", "la": "Sternohyoideus", "de": "Brustbein-Zungenbein-Muskel", "region": "Hals", "fn": "Zieht das Zungenbein nach unten."},
{"id": "omohyoideus", "la": "Omohyoideus", "de": "Schulterblatt-Zungenbein-Muskel", "region": "Hals", "fn": "Senkt das Zungenbein und strafft die Halsfaszie."},
{"id": "levator-scapulae", "la": "Levator scapulae", "de": "Schulterblattheber", "region": "Hals", "fn": "Hebt das Schulterblatt und neigt den Hals zur Seite. Liegt größtenteils unter dem Kapuzenmuskel.", "deep": true},
{"id": "pectoralis-major", "la": "Pectoralis major", "de": "Großer Brustmuskel", "region": "Brust", "fn": "Führt den Arm an den Körper und dreht ihn nach innen."},
{"id": "pectoralis-minor", "la": "Pectoralis minor", "de": "Kleiner Brustmuskel", "region": "Brust", "fn": "Zieht das Schulterblatt nach vorn und unten. Liegt unter dem großen Brustmuskel.", "deep": true},
{"id": "serratus-anterior", "la": "Serratus anterior", "de": "Vorderer Sägemuskel", "region": "Brust", "fn": "Zieht das Schulterblatt nach vorn und hält es am Brustkorb."},
{"id": "deltoideus-vorn", "la": "Deltoideus, vorderer Teil", "de": "Deltamuskel, vorn", "region": "Schultern", "fn": "Hebt den Arm nach vorn."},
{"id": "deltoideus-seitlich", "la": "Deltoideus, mittlerer Teil", "de": "Deltamuskel, seitlich", "region": "Schultern", "fn": "Hebt den Arm zur Seite."},
{"id": "deltoideus-hinten", "la": "Deltoideus, hinterer Teil", "de": "Deltamuskel, hinten", "region": "Schultern", "fn": "Führt den Arm nach hinten."},
{"id": "biceps-lang", "la": "Biceps brachii, langer Kopf", "de": "Zweiköpfiger Armmuskel, außen", "region": "Oberarm", "fn": "Beugt den Ellenbogen und dreht die Handfläche nach oben."},
{"id": "biceps-kurz", "la": "Biceps brachii, kurzer Kopf", "de": "Zweiköpfiger Armmuskel, innen", "region": "Oberarm", "fn": "Beugt den Ellenbogen und dreht die Handfläche nach oben."},
{"id": "brachialis", "la": "Brachialis", "de": "Armbeuger", "region": "Oberarm", "fn": "Kräftigster Beuger des Ellenbogens, liegt unter dem Bizeps."},
{"id": "coracobrachialis", "la": "Coracobrachialis", "de": "Hakenarmmuskel", "region": "Oberarm", "fn": "Führt den Arm nach vorn und an den Körper."},
{"id": "triceps-lang", "la": "Triceps brachii, langer Kopf", "de": "Dreiköpfiger Armstrecker, innen", "region": "Oberarm", "fn": "Streckt den Ellenbogen und führt den Arm nach hinten."},
{"id": "triceps-seitlich", "la": "Triceps brachii, seitlicher Kopf", "de": "Dreiköpfiger Armstrecker, außen", "region": "Oberarm", "fn": "Streckt den Ellenbogen."},
{"id": "triceps-mitte", "la": "Triceps brachii, mittlerer Kopf", "de": "Dreiköpfiger Armstrecker, tief", "region": "Oberarm", "fn": "Streckt den Ellenbogen, besonders wenn der Arm auf Schulterhöhe oder darüber ist."},
{"id": "brachioradialis", "la": "Brachioradialis", "de": "Oberarmspeichenmuskel", "region": "Unterarm", "fn": "Beugt den Ellenbogen in Mittelstellung der Hand."},
{"id": "pronator-teres", "la": "Pronator teres", "de": "Runder Einwärtsdreher", "region": "Unterarm", "fn": "Dreht die Handfläche nach unten."},
{"id": "flexor-carpi-radialis", "la": "Flexor carpi radialis", "de": "Speichenseitiger Handbeuger", "region": "Unterarm", "fn": "Beugt das Handgelenk und neigt es zum Daumen."},
{"id": "palmaris-longus", "la": "Palmaris longus", "de": "Langer Hohlhandmuskel", "region": "Unterarm", "fn": "Spannt die Handflächensehne. Fehlt bei manchen Menschen."},
{"id": "flexor-carpi-ulnaris", "la": "Flexor carpi ulnaris", "de": "Ellenseitiger Handbeuger", "region": "Unterarm", "fn": "Beugt das Handgelenk und neigt es zur Kleinfingerseite."},
{"id": "flexor-digitorum", "la": "Flexor digitorum", "de": "Fingerbeuger", "region": "Unterarm", "fn": "Beugen die Finger und halten den Griff. Oberflächlicher (superficialis) und tiefer Muskel (profundus), hier zusammengefasst, größtenteils unter den Handbeugern.", "deep": true},
{"id": "extensor-carpi-radialis", "la": "Extensor carpi radialis", "de": "Speichenseitige Handstrecker, langer und kurzer", "region": "Unterarm", "fn": "Strecken das Handgelenk und neigen es zum Daumen. Zwei Muskeln, hier zusammengefasst."},
{"id": "extensor-digitorum", "la": "Extensor digitorum", "de": "Fingerstrecker", "region": "Unterarm", "fn": "Streckt die Finger und das Handgelenk."},
{"id": "extensor-carpi-ulnaris", "la": "Extensor carpi ulnaris", "de": "Ellenseitiger Handstrecker", "region": "Unterarm", "fn": "Streckt das Handgelenk und neigt es zur Kleinfingerseite."},
{"id": "abductor-pollicis-longus", "la": "Abductor pollicis longus", "de": "Langer Daumenspreizer", "region": "Unterarm", "fn": "Spreizt den Daumen ab."},
{"id": "rectus-abdominis", "la": "Rectus abdominis", "de": "Gerader Bauchmuskel", "region": "Bauch", "fn": "Beugt den Rumpf. Die Sehnenstreifen ergeben den Sixpack."},
{"id": "obliquus-externus", "la": "Obliquus externus", "de": "Äußerer schräger Bauchmuskel", "region": "Bauch", "fn": "Dreht den Rumpf zur Gegenseite, neigt ihn zur gleichen Seite und beugt ihn."},
{"id": "obliquus-internus", "la": "Obliquus internus", "de": "Innerer schräger Bauchmuskel", "region": "Bauch", "fn": "Dreht und neigt den Rumpf zur gleichen Seite und beugt ihn. Liegt unter dem äußeren schrägen Bauchmuskel.", "deep": true},
{"id": "transversus-abdominis", "la": "Transversus abdominis", "de": "Querer Bauchmuskel", "region": "Bauch", "fn": "Spannt die Bauchwand an und stabilisiert den Rumpf. Tiefste Schicht der seitlichen Bauchmuskeln.", "deep": true},
{"id": "trapezius", "la": "Trapezius", "de": "Kapuzenmuskel", "region": "Rücken", "fn": "Hebt, senkt und dreht das Schulterblatt."},
{"id": "latissimus-dorsi", "la": "Latissimus dorsi", "de": "Breiter Rückenmuskel", "region": "Rücken", "fn": "Zieht den Arm nach unten und hinten, etwa beim Klimmzug."},
{"id": "infraspinatus", "la": "Infraspinatus", "de": "Untergrätenmuskel", "region": "Rücken", "fn": "Dreht den Arm nach außen, Teil der Rotatorenmanschette."},
{"id": "supraspinatus", "la": "Supraspinatus", "de": "Obergrätenmuskel", "region": "Rücken", "fn": "Hilft beim seitlichen Anheben des Arms und stabilisiert die Schulter, Teil der Rotatorenmanschette. Liegt unter dem Kapuzenmuskel.", "deep": true},
{"id": "teres-minor", "la": "Teres minor", "de": "Kleiner Rundmuskel", "region": "Rücken", "fn": "Dreht den Arm nach außen, Teil der Rotatorenmanschette."},
{"id": "teres-major", "la": "Teres major", "de": "Großer Rundmuskel", "region": "Rücken", "fn": "Dreht den Arm nach innen und führt ihn an den Körper."},
{"id": "rhomboideus-major", "la": "Rhomboideus major", "de": "Großer Rautenmuskel", "region": "Rücken", "fn": "Zieht das Schulterblatt zur Wirbelsäule.", "deep": true},
{"id": "erector-spinae", "la": "Erector spinae", "de": "Rückenstrecker", "region": "Rücken", "fn": "Richtet die Wirbelsäule auf und streckt den Rücken. Liegt unter der Rückenfaszie und dem breiten Rückenmuskel.", "deep": true},
{"id": "gluteus-maximus", "la": "Gluteus maximus", "de": "Großer Gesäßmuskel", "region": "Hüfte und Gesäß", "fn": "Streckt die Hüfte beim Aufstehen, Treppensteigen und Sprinten."},
{"id": "gluteus-medius", "la": "Gluteus medius", "de": "Mittlerer Gesäßmuskel", "region": "Hüfte und Gesäß", "fn": "Hält das Becken beim Gehen waagerecht."},
{"id": "gluteus-minimus", "la": "Gluteus minimus", "de": "Kleiner Gesäßmuskel", "region": "Hüfte und Gesäß", "fn": "Spreizt die Hüfte und hält das Becken waagerecht. Liegt unter dem mittleren Gesäßmuskel.", "deep": true},
{"id": "tensor-fasciae-latae", "la": "Tensor fasciae latae", "de": "Schenkelbindenspanner", "region": "Hüfte und Gesäß", "fn": "Beugt und spreizt die Hüfte, spannt die Sehnenplatte außen am Bein."},
{"id": "iliopsoas", "la": "Iliopsoas", "de": "Hüftbeuger (Lenden-Darmbein-Muskel)", "region": "Hüfte und Gesäß", "fn": "Kräftigster Beuger der Hüfte, etwa beim Knieheben. Im Modell ist nur der untere Teil an der Leiste zu sehen, der Rest liegt tief im Becken und an der Lendenwirbelsäule."},
{"id": "pectineus", "la": "Pectineus", "de": "Kammmuskel", "region": "Hüfte und Gesäß", "fn": "Beugt die Hüfte und zieht das Bein nach innen."},
{"id": "rectus-femoris", "la": "Rectus femoris", "de": "Gerader Schenkelmuskel", "region": "Oberschenkel", "fn": "Streckt das Knie und beugt die Hüfte."},
{"id": "vastus-intermedius", "la": "Vastus intermedius", "de": "Mittlerer Schenkelmuskel", "region": "Oberschenkel", "fn": "Streckt das Knie. Liegt unter dem geraden Schenkelmuskel.", "deep": true},
{"id": "vastus-lateralis", "la": "Vastus lateralis", "de": "Äußerer Schenkelmuskel", "region": "Oberschenkel", "fn": "Streckt das Knie."},
{"id": "vastus-medialis", "la": "Vastus medialis", "de": "Innerer Schenkelmuskel", "region": "Oberschenkel", "fn": "Streckt das Knie und führt die Kniescheibe."},
{"id": "sartorius", "la": "Sartorius", "de": "Schneidermuskel", "region": "Oberschenkel", "fn": "Beugt Hüfte und Knie, etwa beim Schneidersitz. Längster Muskel des Körpers."},
{"id": "adductor-longus", "la": "Adductor longus", "de": "Langer Schenkelanzieher", "region": "Oberschenkel", "fn": "Zieht das Bein nach innen."},
{"id": "adductor-brevis", "la": "Adductor brevis", "de": "Kurzer Schenkelanzieher", "region": "Oberschenkel", "fn": "Zieht das Bein nach innen. Liegt unter dem langen Schenkelanzieher und dem Kammmuskel.", "deep": true},
{"id": "gracilis", "la": "Gracilis", "de": "Schlankmuskel", "region": "Oberschenkel", "fn": "Zieht das Bein nach innen und beugt das Knie."},
{"id": "adductor-magnus", "la": "Adductor magnus", "de": "Großer Schenkelanzieher", "region": "Oberschenkel", "fn": "Zieht das Bein nach innen und streckt die Hüfte."},
{"id": "biceps-femoris", "la": "Biceps femoris", "de": "Zweiköpfiger Schenkelbeuger", "region": "Oberschenkel", "fn": "Beugt das Knie, dreht den Unterschenkel nach außen und streckt mit dem langen Kopf die Hüfte."},
{"id": "semitendinosus", "la": "Semitendinosus", "de": "Halbsehnenmuskel", "region": "Oberschenkel", "fn": "Beugt das Knie, dreht den Unterschenkel nach innen und streckt die Hüfte."},
{"id": "semimembranosus", "la": "Semimembranosus", "de": "Halbmembranmuskel", "region": "Oberschenkel", "fn": "Beugt das Knie, dreht den Unterschenkel nach innen und streckt die Hüfte."},
{"id": "tibialis-anterior", "la": "Tibialis anterior", "de": "Vorderer Schienbeinmuskel", "region": "Unterschenkel", "fn": "Hebt den Fuß an."},
{"id": "extensor-digitorum-longus", "la": "Extensor digitorum longus", "de": "Langer Zehenstrecker", "region": "Unterschenkel", "fn": "Hebt die Zehen und den Fuß."},
{"id": "fibularis-longus", "la": "Fibularis longus", "de": "Langer Wadenbeinmuskel", "region": "Unterschenkel", "fn": "Kippt den Fuß nach außen und stützt das Fußgewölbe."},
{"id": "gastrocnemius-innen", "la": "Gastrocnemius, innerer Kopf", "de": "Zwillingswadenmuskel, innen", "region": "Unterschenkel", "fn": "Streckt den Fuß und beugt das Knie."},
{"id": "gastrocnemius-aussen", "la": "Gastrocnemius, äußerer Kopf", "de": "Zwillingswadenmuskel, außen", "region": "Unterschenkel", "fn": "Streckt den Fuß und beugt das Knie."},
{"id": "soleus", "la": "Soleus", "de": "Schollenmuskel", "region": "Unterschenkel", "fn": "Streckt den Fuß und hält uns beim Stehen aufrecht."}
];
// Schichten über tiefen Muskeln: werden durchscheinend, wenn der tiefe Muskel gezeigt werden soll
const COVER={"pectoralis-minor": ["pectoralis-major"], "levator-scapulae": ["trapezius"], "supraspinatus": ["trapezius"], "rhomboideus-major": ["trapezius"], "erector-spinae": ["latissimus-dorsi", "trapezius"], "obliquus-internus": ["obliquus-externus"], "transversus-abdominis": ["obliquus-externus", "obliquus-internus"], "gluteus-minimus": ["gluteus-medius"], "vastus-intermedius": ["rectus-femoris"], "adductor-brevis": ["adductor-longus", "pectineus"], "flexor-digitorum": ["palmaris-longus", "flexor-carpi-radialis", "flexor-carpi-ulnaris"]};
const VIEWS={vorn:0,seite:Math.PI/2,hinten:Math.PI};
let world=null,live=null;   // Geometrie nur einmal berechnen; höchstens ein Modell gleichzeitig
const build=THREE=>{
const T=THREE,{sin,cos,PI,abs,max,min,hypot,sign,floor}=Math,R=PI/180,V=(x,y,z)=>new T.Vector3(x,y,z);
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const ip=(A,t)=>{const n=A.length-1,x=min(n-1e-6,max(0,t*n)),i=floor(x),f=x-i,g=k=>A[max(0,min(n,k))];return A[0].map((_,k)=>cr(g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k],f))};
const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

// ---------- Farben: ein Rotton in drei Stufen ----------
const SHADE=['#a03c30','#bf5341','#d57a60'].map(c=>new T.Color(c));
const TENDON=new T.Color('#eadbc8'),PALE=new T.Color('#cdc8c2'),BONE=new T.Color('#e3d6c3'),SKIN=new T.Color('#f3f1ec');
const WIDER=1.14;            // Muskeln breiter als in der ersten Fassung
const FURROW=.72;            // Helligkeit der Furchen zwischen den Muskeln
const NEAR=.5,FAR=.78;      // bis NEAR ganz Muskelfarbe, ab FAR weißer Körper

// Rumpf: Höhe, halbe Breite, Tiefe vorn, Tiefe hinten
const TO=[[7.9,.5,.3,.35],[8.3,1.2,.62,.7],[8.8,1.55,.8,.9],[9.5,1.62,.88,.95],[10.2,1.46,.86,.78],[10.8,1.32,.84,.68],[11.5,1.38,.92,.75],[12.3,1.58,1.05,.92],[13,1.74,1.1,1.02],[13.6,1.74,1.02,1.04],[14.1,1.6,.84,.95],[14.5,1.25,.62,.76],[14.8,.8,.48,.6],[15.1,.5,.42,.5]];
const prof=y=>{let i=0;while(i<TO.length-2&&TO[i+1][0]<y)i++;const g=k=>TO[max(0,min(TO.length-1,k))],f=min(1,max(0,(y-TO[i][0])/(TO[i+1][0]-TO[i][0])));return[1,2,3].map(k=>max(.05,cr(g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k],f)))};
const tor=(th,y,o=0)=>{const[w,f,b]=prof(y),s=sin(th*R),c=cos(th*R),q=x=>sign(x)*abs(x)**.86;return V((w+o)*q(s),y,((c>0?f:b)+o)*q(c))};
// Gliedmaßen: Achse, Winkel 0 vorn, 90 außen
const limb=(a,b)=>{const d=b.clone().sub(a),n=d.clone().normalize(),f=V(0,0,1).addScaledVector(n,-n.z).normalize(),l=f.clone().cross(n).negate();if(l.x<0)l.negate();
 return(t,an,r)=>a.clone().addScaledVector(d,t).addScaledVector(f,cos(an*R)*r).addScaledVector(l,sin(an*R)*r)};
const S=V(1.92,14.3,-.08),E=V(2.72,11.45,-.12),W=V(3.3,9.1,.22),H=V(.98,9.3,0),K=V(1.1,4.95,.05),A=V(1.18,.8,-.2);
const UA=limb(S,E),FA=limb(E,W),TH=limb(H,K),SH=limb(K,A),TR=(y,a,o)=>tor(a,y,o);
const O3=V(0,0,0),geo=(ring,N,Mm,rep,ten,edge,t0=.09)=>{const p=[],u=[],c=[],ix=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=Mm;i++){const v=j/N,q=ring(v,i/Mm);p.push(q.x,q.y,q.z);u.push(i/Mm*rep,v*2);const e=edge(i/Mm),t=ten*(1-ss(t0*.3,t0,v)*(1-ss(.91,1,v)));c.push(e,t,0)}
 for(let j=0;j<N;j++)for(let i=0;i<Mm;i++){const a=j*(Mm+1)+i,b=a+Mm+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.userData.c=c;g.userData.m=Mm+1;let vo=0;const A3=V(),B3=V(),C3=V();for(let i=0;i<ix.length;i+=3){A3.fromArray(p,ix[i]*3);B3.fromArray(p,ix[i+1]*3);C3.fromArray(p,ix[i+2]*3);vo+=A3.dot(B3.sub(O3).cross(C3.sub(O3)))}if(vo<0)for(let i=0;i<ix.length;i+=3){const q=ix[i];ix[i]=ix[i+1];ix[i+1]=q}g.setIndex(ix);g.computeVertexNormals();return g};
// Spindel: Stationen [t, Winkel, halbe Breite in Grad, r innen, r außen]
const tube=(P,st,o={})=>{const cap=o.cap||0,wd=o.wide??WIDER,g=geo((v,u)=>{const[t,a,w,r0,r1]=ip(st,v),f=(u-.25)*2*PI,k=cap?(1-abs(2*v-1)**cap)**.5:min(1,ss(0,.05,v)*.85+.15)*min(1,ss(0,.05,1-v)*.85+.15),m=(r0+r1)/2,h=(r1-r0)/2*k,cs=cos(f),sn=sin(f);
  return P(t,a+w*wd*(cap?.75+.25*k:k)*sign(cs)*abs(cs)**.75,r0+(m-r0)*k+h*sign(sn)*abs(sn)**.8)},44,28,o.rep||2,o.ten??1,u=>.62+.38*ss(-.15,.55,sin((u-.25)*2*PI)));
 g.userData.a=22*29+14;return g};
// Fläche: Reihen von Punkten, [Winkel,Höhe] auf dem Rumpf oder [x,y,z] frei
const sheet=(rows,th,o={})=>{const flat=rows.every(r=>r.every(p=>p.length==2)),off=o.off||.03,RR=flat?rows:rows.map(r=>r.map(p=>p.length==2?tor(p[0],p[1],off).toArray():p));
 const P=(u,v)=>{const q=ip(RR.map(r=>ip(r,u)),v);return flat?tor(q[0],q[1],off):V(...q)},M2=22;
 const g=geo((v,w)=>{const top=w<=.5,u=min(1,max(0,top?w*2:2-w*2)),e=.004,p=P(u,v),a=P(min(1,u+e),v).sub(P(max(0,u-e),v)),b=P(u,min(1,v+e)).sub(P(u,max(0,v-e))),n=a.cross(b).normalize();
  if(n.dot(V(p.x,o.up||0,p.z))<0)n.negate();const k=(1-abs(2*u-1)**3.2)**.5*(.12+.88*(1-abs(2*v-1)**2.6)**.6);return p.addScaledVector(n,top?th*k:-.05-th*.25*k)},34,M2*2,o.rep||4,o.ten??1,w=>w<=.5?.64+.36*ss(0,.12,min(w*2,1-w*2)):.8,o.t0);
 g.userData.a=17*(M2*2+1)+M2/2;return g};
const rope=(pts,w,th,o={})=>{const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)));const g=geo((v,u)=>{const p=cv.getPoint(v),t=cv.getTangent(v),n=V(p.x*(o.n||1),0,p.z+.3).normalize(),s=t.clone().cross(n).normalize(),m=s.clone().cross(t).normalize(),f=(u-.25)*2*PI,k=.45+.55*sin(PI*v)**.6;if(m.dot(n)<0)m.negate();return p.addScaledVector(s,cos(f)*w*k).addScaledVector(m,sin(f)*th*k)},34,20,1.6,1,u=>.62+.38*ss(-.2,.5,sin((u-.25)*2*PI)));g.userData.a=17*21+10;return g};

const G={hals:'Hals',brust:'Brust',schulter:'Schultern',arm:'Oberarm',unter:'Unterarm',bauch:'Bauch',ruecken:'Rücken',huefte:'Hüfte und Gesäß',bein:'Oberschenkel',wade:'Unterschenkel'};
// [lateinisch, deutsch, Region, Farbstufe 0 dunkel bis 2 hell, Funktion, Form]
const M=[
// Hals
['Sternocleidomastoideus','Großer Kopfwender','hals',1,'Dreht den Kopf zur Gegenseite und neigt ihn.',()=>[rope([[.58,16.4,-.2],[.54,15.8,.06],[.36,15.2,.36],[.12,14.72,.5]],.19,.12)]],
['Sternohyoideus','Brustbein-Zungenbein-Muskel','hals',2,'Zieht das Zungenbein nach unten.',()=>[rope([[.11,15.75,.42],[.12,15.25,.47],[.1,14.72,.53]],.12,.07)]],
['Omohyoideus','Schulterblatt-Zungenbein-Muskel','hals',0,'Senkt das Zungenbein und strafft die Halsfaszie.',()=>[rope([[.24,15.7,.4],[.33,15.3,.42],[.55,15,.3],[.95,14.82,.05]],.08,.06)]],
['Levator scapulae','Schulterblattheber','hals',2,'Hebt das Schulterblatt und neigt den Hals zur Seite. Liegt größtenteils unter dem Kapuzenmuskel.',()=>[rope([[.5,16,-.25],[.6,15.4,-.3],[.82,14.9,-.5],[.95,14.55,-.7]],.12,.08)]],
// Brust
['Pectoralis major','Großer Brustmuskel','brust',1,'Führt den Arm an den Körper und dreht ihn nach innen.',()=>[sheet([[[46,14.5],[16,14.52],[2,14.1],[1.5,13.4],[2.5,12.8],[20,12.42]],[[55,14.4],[42,14.3],[33,13.95],[31,13.4],[33,12.9],[42,12.6]],[[1.62,14.25,.56],[1.6,14.12,.72],[1.55,13.85,.84],[1.52,13.5,.9],[1.52,13.2,.88],[1.55,13,.8]],[[2.05,13.95,.42],[2.07,13.85,.45],[2.09,13.72,.46],[2.1,13.6,.45],[2.1,13.5,.42],[2.1,13.42,.36]]],.3,{rep:6,ten:.35})]],
['Pectoralis minor','Kleiner Brustmuskel','brust',2,'Zieht das Schulterblatt nach vorn und unten. Liegt unter dem großen Brustmuskel.',()=>[sheet([[[34,13.3],[42,12.95],[52,12.65]],[[48,13.7],[52,13.45],[60,13.2]],[[1.5,14.25,.42],[1.55,14.2,.42],[1.6,14.12,.42]]],.09,{off:0,rep:2})]],
['Serratus anterior','Vorderer Sägemuskel','brust',0,'Zieht das Schulterblatt nach vorn und hält es am Brustkorb.',()=>[13.05,12.68,12.31,11.96].map((y,i)=>sheet([[[57-i*3,y-.08],[57-i*3,y-.4]],[[78,y+.16],[78,y-.24]],[[100,y+.42],[100,y-.02]]],.13,{rep:1.3,ten:.2}))],
// Schulter
['Deltoideus, vorderer Teil','Deltamuskel, vorn','schulter',2,'Hebt den Arm nach vorn.',()=>[tube(UA,[[-.17,-10,45,.05,.42],[-.05,12,34,.2,.68],[.1,22,30,.3,.76],[.26,38,25,.3,.72],[.4,62,15,.3,.56],[.52,80,7,.28,.4]],{ten:.6})]],
['Deltoideus, mittlerer Teil','Deltamuskel, seitlich','schulter',1,'Hebt den Arm zur Seite.',()=>[tube(UA,[[-.17,90,45,.05,.42],[-.05,82,37,.2,.72],[.1,86,35,.3,.8],[.26,88,27,.3,.75],[.4,89,15,.3,.58],[.52,90,7,.28,.4]],{ten:.6})]],
['Deltoideus, hinterer Teil','Deltamuskel, hinten','schulter',2,'Führt den Arm nach hinten.',()=>[tube(UA,[[-.17,190,45,.05,.42],[-.05,156,38,.2,.68],[.1,150,31,.3,.76],[.26,138,25,.3,.72],[.4,116,14,.3,.56],[.52,100,7,.28,.4]],{ten:.6})]],
// Oberarm
['Biceps brachii, langer Kopf','Zweiköpfiger Armmuskel, außen','arm',0,'Beugt den Ellenbogen und dreht die Handfläche nach oben.',()=>[tube(UA,[[.12,18,10,.28,.45],[.32,20,21,.26,.6],[.6,20,24,.26,.7],[.82,17,19,.25,.56],[1.04,8,7,.22,.33]])]],
['Biceps brachii, kurzer Kopf','Zweiköpfiger Armmuskel, innen','arm',1,'Beugt den Ellenbogen und dreht die Handfläche nach oben.',()=>[tube(UA,[[.12,-20,10,.28,.45],[.32,-24,22,.26,.6],[.6,-27,25,.26,.7],[.82,-22,20,.25,.56],[1.04,-6,7,.22,.33]])]],
['Brachialis','Armbeuger','arm',2,'Kräftigster Beuger des Ellenbogens, liegt unter dem Bizeps.',()=>[tube(UA,[[.42,62,8,.24,.4],[.62,60,20,.24,.56],[.85,56,22,.22,.5],[1.05,30,9,.2,.33]]),tube(UA,[[.5,-66,6,.24,.38],[.7,-64,14,.24,.52],[.88,-60,16,.22,.45],[1.03,-30,8,.2,.32]])]],
['Coracobrachialis','Hakenarmmuskel','arm',2,'Führt den Arm nach vorn und an den Körper.',()=>[tube(UA,[[.05,-50,12,.25,.42],[.25,-62,16,.25,.52],[.5,-72,6,.24,.38]])]],
['Triceps brachii, langer Kopf','Dreiköpfiger Armstrecker, innen','arm',0,'Streckt den Ellenbogen und führt den Arm nach hinten.',()=>[tube(UA,[[.06,-150,16,.25,.42],[.3,-146,36,.26,.66],[.52,-148,38,.26,.68],[.74,-155,24,.25,.5],[.95,-172,8,.22,.32]])]],
['Triceps brachii, seitlicher Kopf','Dreiköpfiger Armstrecker, außen','arm',1,'Streckt den Ellenbogen.',()=>[tube(UA,[[.14,132,14,.26,.45],[.34,130,34,.26,.68],[.52,130,36,.26,.67],[.72,142,26,.25,.5],[.95,168,8,.22,.32]])]],
['Triceps brachii, mittlerer Kopf','Dreiköpfiger Armstrecker, tief','arm',2,'Streckt den Ellenbogen, besonders wenn der Arm auf Schulterhöhe oder darüber ist.',()=>[tube(UA,[[.5,-94,8,.24,.4],[.74,-98,22,.24,.5],[.92,-115,16,.22,.4],[1,-140,7,.2,.32]])]],
// Unterarm
['Brachioradialis','Oberarmspeichenmuskel','unter',1,'Beugt den Ellenbogen in Mittelstellung der Hand.',()=>[tube(FA,[[-.26,78,10,.28,.42],[-.05,64,22,.24,.54],[.18,52,25,.24,.6],[.42,46,18,.22,.46],[.68,50,8,.2,.3],[.95,62,5,.18,.24]])]],
['Pronator teres','Runder Einwärtsdreher','unter',0,'Dreht die Handfläche nach unten.',()=>[tube(FA,[[-.1,-62,8,.26,.4],[.04,-42,14,.24,.5],[.2,-14,14,.24,.48],[.42,22,7,.22,.36]])]],
['Flexor carpi radialis','Speichenseitiger Handbeuger','unter',2,'Beugt das Handgelenk und neigt es zum Daumen.',()=>[tube(FA,[[-.04,-62,8,.24,.42],[.2,-26,18,.24,.56],[.42,-8,18,.22,.47],[.66,6,8,.2,.31],[.96,14,5,.18,.24]])]],
['Palmaris longus','Langer Hohlhandmuskel','unter',1,'Spannt die Handflächensehne. Fehlt bei manchen Menschen.',()=>[tube(FA,[[-.04,-72,7,.24,.42],[.2,-56,13,.24,.57],[.42,-40,13,.22,.47],[.64,-20,6,.2,.31],[.98,-4,4,.18,.24]])]],
['Flexor carpi ulnaris','Ellenseitiger Handbeuger','unter',0,'Beugt das Handgelenk und neigt es zur Kleinfingerseite.',()=>[tube(FA,[[-.04,-95,12,.24,.42],[.2,-102,34,.24,.57],[.45,-92,36,.22,.47],[.72,-72,20,.2,.33],[.98,-62,7,.18,.25]])]],
['Flexor digitorum','Fingerbeuger','unter',2,'Beugen die Finger und halten den Griff. Oberflächlicher (superficialis) und tiefer Muskel (profundus), hier zusammengefasst, größtenteils unter den Handbeugern.',()=>[tube(FA,[[0,-75,16,.22,.42],[.22,-66,32,.22,.51],[.48,-52,32,.21,.43],[.75,-30,18,.19,.29],[1,-20,10,.17,.23]])]],
['Extensor carpi radialis','Speichenseitige Handstrecker, langer und kurzer','unter',2,'Strecken das Handgelenk und neigen es zum Daumen. Zwei Muskeln, hier zusammengefasst.',()=>[tube(FA,[[-.14,98,9,.26,.42],[.06,94,16,.24,.55],[.26,90,18,.23,.55],[.5,88,12,.21,.4],[.75,104,6,.19,.27],[.98,118,4,.18,.24]])]],
['Extensor digitorum','Fingerstrecker','unter',0,'Streckt die Finger und das Handgelenk.',()=>[tube(FA,[[-.04,122,9,.24,.42],[.2,130,22,.23,.56],[.45,134,24,.21,.46],[.7,150,14,.19,.31],[1,170,9,.18,.24]])]],
['Extensor carpi ulnaris','Ellenseitiger Handstrecker','unter',1,'Streckt das Handgelenk und neigt es zur Kleinfingerseite.',()=>[tube(FA,[[-.04,150,9,.24,.42],[.2,176,22,.23,.55],[.45,184,24,.21,.45],[.7,200,14,.19,.31],[.98,215,6,.18,.24]])]],
['Abductor pollicis longus','Langer Daumenspreizer','unter',2,'Spreizt den Daumen ab.',()=>[tube(FA,[[.5,120,6,.2,.36],[.7,92,13,.19,.35],[.86,70,11,.18,.3],[1.02,58,5,.17,.24]])]],
// Bauch
['Rectus abdominis','Gerader Bauchmuskel','bauch',2,'Beugt den Rumpf. Die Sehnenstreifen ergeben den Sixpack.',()=>[[12.55,11.95],[11.95,11.36],[11.36,10.76]].map(([a,b])=>tube(TR,[[a,14.5,14,-.06,.13],[(a+b)/2,14.5,14.3,-.06,.17],[b,14.5,14,-.06,.13]],{cap:8,rep:2.4,ten:.15,wide:1})).concat(tube(TR,[[10.76,14.5,14,-.06,.12],[10.2,14,13.8,-.06,.14],[9.5,11.5,11.3,-.06,.12],[8.75,6,5.8,-.06,.06]],{rep:2.4,ten:.4,wide:1}))],
['Obliquus externus','Äußerer schräger Bauchmuskel','bauch',1,'Dreht den Rumpf zur Gegenseite, neigt ihn zur gleichen Seite und beugt ihn.',()=>[sheet([[[50,12.55],[66,12.3],[84,11.95],[104,11.5],[122,11]],[[38,12.05],[54,11.65],[72,11.3],[90,10.95],[118,10.7]],[[28.5,11.6],[28.5,10.95],[32,10.3],[60,10.15],[112,10.3]]],.16,{rep:5,ten:.3})]],
['Obliquus internus','Innerer schräger Bauchmuskel','bauch',2,'Dreht und neigt den Rumpf zur gleichen Seite und beugt ihn. Liegt unter dem äußeren schrägen Bauchmuskel.',()=>[sheet([[[42,11.95],[62,12],[84,11.7],[106,11.3]],[[34,11.3],[56,11.2],[76,11],[108,10.85]],[[33,10.5],[42,10.4],[64,10.35],[104,10.45]]],.07,{rep:5,off:.012,ten:.3})]],
['Transversus abdominis','Querer Bauchmuskel','bauch',0,'Spannt die Bauchwand an und stabilisiert den Rumpf. Tiefste Schicht der seitlichen Bauchmuskeln.',()=>[sheet([[[40,11.85],[38,11.2],[38,10.55]],[[70,11.75],[70,11.1],[70,10.5]],[[102,11.3],[104,10.95],[102,10.55]]],.03,{rep:5,off:.004,ten:.3})]],
// Rücken
['Trapezius','Kapuzenmuskel','ruecken',1,'Hebt, senkt und dreht das Schulterblatt.',()=>[sheet([[[.03,16.25,-.6],[.03,15.5,-.58],[.02,14.7,-.72],[.015,13.7,-1.1],[.015,12.6,-1.03],[.015,11.75,-.86]],[[.5,15.55,-.22],[.62,15.3,-.42],[.7,14.65,-.78],[.62,13.9,-1.1],[.42,13.1,-1.13],[.2,12.2,-1]],[[.98,15,.02],[1.15,14.98,-.25],[1.2,14.6,-.7],[1.02,14.15,-1.03],[.68,13.6,-1.13],[.34,12.7,-1.08]],[[1.5,14.78,.18],[1.78,14.78,-.12],[1.72,14.62,-.5],[1.42,14.38,-.86],[1,14.05,-1.05],[.62,13.5,-1.13]]],.15,{rep:6,ten:.25,up:.6})]],
['Latissimus dorsi','Breiter Rückenmuskel','ruecken',2,'Zieht den Arm nach unten und hinten, etwa beim Klimmzug.',()=>[sheet([[[177,12.6],[178,11.9],[177.5,11.1],[170,10.3],[138,10.3]],[[150,12.95],[146,12.4],[140,11.9],[132,11.3],[121,10.95]],[[124,13.25],[119,12.95],[114,12.6],[110,12.2],[108,11.75]],[[104,13.6],[102,13.4],[100,13.15],[98,12.9],[97,12.5]],[[1.92,13.85,-.1],[1.93,13.8,-.06],[1.94,13.74,-.02],[1.95,13.68,.02],[1.95,13.6,.06]]],.2,{rep:6,ten:.95,off:.09,t0:.26})]],
['Infraspinatus','Untergrätenmuskel','ruecken',0,'Dreht den Arm nach außen, Teil der Rotatorenmanschette.',()=>[sheet([[[153,14.12],[156,13.6],[152,13.15]],[[134,14.1],[136,13.72],[134,13.38]],[[1.95,14.25,-.5],[1.97,14.12,-.52],[1.98,14,-.5]]],.17,{rep:2.5,off:.06,ten:.4})]],
['Supraspinatus','Obergrätenmuskel','ruecken',2,'Hilft beim seitlichen Anheben des Arms und stabilisiert die Schulter, Teil der Rotatorenmanschette. Liegt unter dem Kapuzenmuskel.',()=>[rope([[1,14.42,-.72],[1.4,14.52,-.5],[1.8,14.6,-.2],[2,14.6,-.05]],.17,.1)]],
['Teres minor','Kleiner Rundmuskel','ruecken',2,'Dreht den Arm nach außen, Teil der Rotatorenmanschette.',()=>[sheet([[[143,13.42],[141,13.2]],[[127,13.68],[125,13.48]],[[1.96,14.02,-.44],[1.97,13.88,-.42]]],.18,{rep:1,off:.08,ten:.4})]],
['Teres major','Großer Rundmuskel','ruecken',1,'Dreht den Arm nach innen und führt ihn an den Körper.',()=>[sheet([[[151,13.24],[146,12.84]],[[126,13.5],[124,13.1]],[[1.93,13.95,-.36],[1.95,13.68,-.34]]],.17,{rep:1.6,off:.06,ten:.4})]],
['Rhomboideus major','Großer Rautenmuskel','ruecken',0,'Zieht das Schulterblatt zur Wirbelsäule.',()=>[sheet([[[179,14.2],[179,13.6],[179,13]],[[166,14.1],[166,13.45],[165,12.8]],[[151,14],[151,13.4],[149,12.75]]],.08,{rep:4,off:.01,ten:.3})]],
['Erector spinae','Rückenstrecker','ruecken',1,'Richtet die Wirbelsäule auf und streckt den Rücken. Liegt unter der Rückenfaszie und dem breiten Rückenmuskel.',()=>[tube(TR,[[12.6,170,6,-.08,.04],[11.6,168,8,-.08,.09],[10.8,168,9,-.08,.1],[10.35,171,7,-.08,.03]],{rep:2,ten:.5})]],
// Hüfte
['Gluteus maximus','Großer Gesäßmuskel','huefte',1,'Streckt die Hüfte beim Aufstehen, Treppensteigen und Sprinten.',()=>[tube(TH,[[-.27,190,30,.3,.82],[-.16,176,50,.4,1.16],[-.02,168,56,.45,1.3],[.1,158,50,.45,1.18],[.22,130,28,.45,.96],[.32,108,10,.45,.86]],{rep:4,ten:.35,wide:1.06})]],
['Gluteus medius','Mittlerer Gesäßmuskel','huefte',2,'Hält das Becken beim Gehen waagerecht.',()=>[tube(TH,[[-.33,112,42,.2,.52],[-.24,112,42,.3,.78],[-.13,104,32,.4,.88],[0,92,12,.5,.84]],{rep:3,ten:.5})]],
['Gluteus minimus','Kleiner Gesäßmuskel','huefte',0,'Spreizt die Hüfte und hält das Becken waagerecht. Liegt unter dem mittleren Gesäßmuskel.',()=>[tube(TH,[[-.26,108,30,.3,.62],[-.18,106,30,.35,.74],[-.09,100,24,.4,.82],[0,92,10,.5,.82]],{rep:2.4,ten:.5})]],
['Tensor fasciae latae','Schenkelbindenspanner','huefte',0,'Beugt und spreizt die Hüfte, spannt die Sehnenplatte außen am Bein.',()=>[tube(TH,[[-.25,58,10,.4,.74],[-.12,62,18,.45,.95],[.04,72,18,.5,1.02],[.2,84,11,.6,1],[.3,88,6,.7,.96]])]],
['Iliopsoas','Hüftbeuger (Lenden-Darmbein-Muskel)','huefte',1,'Kräftigster Beuger der Hüfte, etwa beim Knieheben. Im Modell ist nur der untere Teil an der Leiste zu sehen, der Rest liegt tief im Becken und an der Lendenwirbelsäule.',()=>[tube(TH,[[-.29,4,13,.3,.74],[-.15,2,18,.35,.86],[0,-12,17,.35,.86],[.13,-32,9,.3,.7]],{ten:.4})]],
['Pectineus','Kammmuskel','huefte',2,'Beugt die Hüfte und zieht das Bein nach innen.',()=>[tube(TH,[[-.1,-62,15,.35,.74],[0,-42,17,.35,.78],[.13,-24,10,.35,.7]],{ten:.5})]],
// Oberschenkel
['Rectus femoris','Gerader Schenkelmuskel','bein',2,'Streckt das Knie und beugt die Hüfte.',()=>[tube(TH,[[-.12,30,7,.45,.8],[.08,18,17,.5,.98],[.32,9,25,.5,1.06],[.58,4,23,.45,.94],[.78,0,13,.4,.72],[.93,-2,7,.36,.54]],{rep:2.6})]],
['Vastus intermedius','Mittlerer Schenkelmuskel','bein',0,'Streckt das Knie. Liegt unter dem geraden Schenkelmuskel.',()=>[tube(TH,[[.12,14,14,.45,.86],[.35,8,24,.45,.95],[.6,4,22,.42,.87],[.8,0,12,.36,.66],[.93,-2,6,.34,.5]],{rep:2.6})]],
['Vastus lateralis','Äußerer Schenkelmuskel','bein',1,'Streckt das Knie.',()=>[tube(TH,[[.04,82,14,.5,.86],[.22,68,38,.5,1.03],[.48,58,40,.45,1.03],[.72,50,36,.4,.86],[.88,36,20,.36,.64],[.97,22,8,.34,.5]],{rep:3})]],
['Vastus medialis','Innerer Schenkelmuskel','bein',1,'Streckt das Knie und führt die Kniescheibe.',()=>[tube(TH,[[.26,-34,8,.45,.78],[.5,-38,24,.45,.88],[.72,-44,34,.4,.86],[.88,-46,32,.36,.76],[.99,-34,14,.34,.54]],{rep:2.6})]],
['Sartorius','Schneidermuskel','bein',0,'Beugt Hüfte und Knie, etwa beim Schneidersitz. Längster Muskel des Körpers.',()=>[tube(TH,[[-.22,46,7,.5,.78],[-.04,18,9,.7,.95],[.12,-14,10,.72,.99],[.3,-42,11,.7,.97],[.52,-72,11,.65,.92],[.76,-94,10,.55,.79],[.95,-98,8,.45,.66],[1.06,-66,6,.36,.5]],{rep:1.5})]],
['Adductor longus','Langer Schenkelanzieher','bein',1,'Zieht das Bein nach innen.',()=>[tube(TH,[[-.02,-82,9,.4,.84],[.14,-68,20,.4,.94],[.3,-62,20,.4,.93],[.48,-50,9,.4,.78]],{ten:.5})]],
['Adductor brevis','Kurzer Schenkelanzieher','bein',0,'Zieht das Bein nach innen. Liegt unter dem langen Schenkelanzieher und dem Kammmuskel.',()=>[tube(TH,[[-.01,-74,9,.35,.8],[.11,-66,14,.4,.88],[.26,-54,8,.4,.87]],{ten:.5})]],
['Gracilis','Schlankmuskel','bein',2,'Zieht das Bein nach innen und beugt das Knie.',()=>[tube(TH,[[.02,-100,9,.4,.84],[.2,-101,14,.45,.92],[.5,-100,13,.45,.86],[.8,-108,8,.42,.7],[1.06,-78,5,.34,.48]])]],
['Adductor magnus','Großer Schenkelanzieher','bein',0,'Zieht das Bein nach innen und streckt die Hüfte.',()=>[tube(TH,[[.02,-128,14,.4,.84],[.22,-126,20,.42,.92],[.45,-122,18,.42,.84],[.72,-116,7,.4,.66]])]],
['Biceps femoris','Zweiköpfiger Schenkelbeuger','bein',2,'Beugt das Knie, dreht den Unterschenkel nach außen und streckt mit dem langen Kopf die Hüfte.',()=>[tube(TH,[[.06,172,9,.4,.86],[.28,158,24,.42,1],[.52,146,30,.4,.97],[.76,136,22,.38,.78],[.94,122,10,.36,.62],[1.05,112,6,.34,.5]],{rep:2.6})]],
['Semitendinosus','Halbsehnenmuskel','bein',1,'Beugt das Knie, dreht den Unterschenkel nach innen und streckt die Hüfte.',()=>[tube(TH,[[.06,188,9,.4,.86],[.28,198,18,.42,1.01],[.52,200,20,.4,.95],[.74,212,11,.42,.78],[.92,230,6,.42,.64],[1.07,264,5,.34,.48]])]],
['Semimembranosus','Halbmembranmuskel','bein',0,'Beugt das Knie, dreht den Unterschenkel nach innen und streckt die Hüfte.',()=>[tube(TH,[[.2,218,8,.4,.84],[.42,222,17,.42,.92],[.66,224,25,.4,.84],[.86,224,20,.38,.68],[1.02,232,9,.34,.52]])]],
// Unterschenkel
['Tibialis anterior','Vorderer Schienbeinmuskel','wade',2,'Hebt den Fuß an.',()=>[tube(SH,[[.05,34,9,.3,.46],[.22,28,22,.28,.61],[.42,25,21,.26,.56],[.64,14,12,.23,.42],[.85,-6,7,.2,.31],[1,-24,5,.18,.27]])]],
['Extensor digitorum longus','Langer Zehenstrecker','wade',0,'Hebt die Zehen und den Fuß.',()=>[tube(SH,[[.05,56,6,.3,.45],[.25,60,11,.28,.59],[.5,54,11,.26,.52],[.75,34,8,.22,.36],[1,16,5,.18,.27]])]],
['Fibularis longus','Langer Wadenbeinmuskel','wade',1,'Kippt den Fuß nach außen und stützt das Fußgewölbe.',()=>[tube(SH,[[.03,82,8,.3,.47],[.22,86,16,.28,.6],[.45,84,16,.26,.54],[.7,96,9,.22,.37],[1,118,5,.18,.27]])]],
['Gastrocnemius, innerer Kopf','Zwillingswadenmuskel, innen','wade',1,'Streckt den Fuß und beugt das Knie.',()=>[tube(SH,[[-.12,-158,12,.3,.52],[.06,-146,30,.28,.7],[.22,-142,38,.28,.83],[.38,-146,34,.28,.76],[.5,-158,18,.28,.58],[.56,-168,8,.28,.45]],{rep:3})]],
['Gastrocnemius, äußerer Kopf','Zwillingswadenmuskel, außen','wade',2,'Streckt den Fuß und beugt das Knie.',()=>[tube(SH,[[-.12,158,12,.3,.52],[.06,146,28,.28,.68],[.21,143,35,.28,.79],[.35,148,30,.28,.71],[.46,160,16,.28,.56],[.52,169,8,.28,.45]],{rep:3})]],
['Soleus','Schollenmuskel','wade',0,'Streckt den Fuß und hält uns beim Stehen aufrecht.',()=>[tube(SH,[[.1,-98,8,.28,.5],[.32,-92,22,.27,.6],[.52,-104,32,.25,.56],[.7,-130,30,.22,.42],[.86,-165,12,.2,.33]],{rep:2.4}),tube(SH,[[.1,112,6,.28,.5],[.32,114,16,.27,.58],[.52,124,28,.25,.54],[.7,145,28,.22,.41],[.86,170,10,.2,.33]],{rep:2.4})]]
];

const grp=null;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,1,200),mod=new T.Group();sc.add(mod);
sc.add(new T.HemisphereLight('#ffffff','#a9a4a8',1.9));
const rig=new T.Group();sc.add(rig);const L=new T.DirectionalLight('#fff6ea',2.3);L.position.set(-9,14,18);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-10,right:10,top:11,bottom:-11,near:1,far:60});L.shadow.normalBias=.03;L.shadow.radius=3;rig.add(L,L.target);const L2=new T.DirectionalLight('#dfe8ff',.7);L2.position.set(14,4,-6);rig.add(L2,L2.target);
// Faserstruktur
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const mk=dark=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);for(let i=0;i<20;i++){const b=(i+.5+(rnd()-.5)*.5)*25.6,p=rnd()*6.3,a=2+rnd()*3;x.strokeStyle=`rgba(${dark},${.3+rnd()*.35})`;x.lineWidth=1.6+rnd()*1.8;x.beginPath();for(let y=0;y<=512;y+=16)x.lineTo(b+a*sin(y/512*2*PI+p),y);x.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const fib=mk('60,14,12');fib.colorSpace=T.SRGBColorSpace;const bmp=mk('0,0,0');
const white=new T.MeshStandardMaterial({color:SKIN,roughness:.75,side:T.DoubleSide});
const put=(g,m,mir)=>{if(mir){g=g.clone();const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));const x=g.index.array.slice();for(let i=0;i<x.length;i+=3)[x[i],x[i+1]]=[x[i+1],x[i]];g.setIndex([...x]);g.computeVertexNormals()}const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;mod.add(o);return o};
const both=g=>[put(g,white,0),put(g,white,1)];

// ---------- Körper unter den Muskeln: übernimmt die Farbe des nächsten Muskels ----------
const flesh=new T.MeshStandardMaterial({color:'#fff',vertexColors:true,roughness:.7,side:T.DoubleSide}),BASE=[];
const under=(g,two,bone)=>{const at=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3);
 for(const m of two?[0,1]:[0])put(g,flesh,m).geometry.setAttribute('color',at);BASE.push({at,p:g.attributes.position,m:g.userData.m,bone})};
const lin=(P,st,n=40,m=28)=>geo((v,u)=>{const[t,r]=ip(st,v);return P(t,u*360,r)},n,m,1,0,()=>1);
under(geo((v,u)=>tor(u*360,7.9+v*7.1,-.01),130,120,1,0,()=>1),0,(x,y,z)=>{const a=abs(Math.atan2(x,z)/R),b=(lo,hi,e,v)=>ss(lo-e,lo+e,v)*(1-ss(hi-e,hi+e,v));
 return max(z>0?b(12.7,14.5,.15,y)*(1-ss(.12,.24,x)):0,z>0?b(8.9,10.7,.25,y)*b(.3,1.25,.12,x):0,z<0?b(9.1,10.7,.25,y)*(1-ss(.35,.65,x)):0)});
under(lin(UA,[[-.1,.1],[0,.44],[.2,.46],[.4,.47],[.6,.46],[.8,.38],[.95,.3],[1.05,.27]],90,64),1);
under(lin(FA,[[-.06,.26],[.05,.36],[.2,.42],[.4,.36],[.6,.27],[.8,.215],[1,.215],[1.06,.2]],90,64),1);
under(lin(TH,[[-.12,.4],[0,.8],[.2,.86],[.4,.84],[.6,.77],[.8,.6],[.93,.5],[1,.5],[1.06,.44]],100,72),1);
under(lin(SH,[[-.05,.42],[.03,.45],[.12,.46],[.25,.5],[.4,.47],[.6,.36],[.75,.28],[.9,.25],[1,.28],[1.06,.2]],100,64),1,(x,y,z)=>{const t=(4.95-y)/4.15,a=Math.atan2(x-1.1-.08*t,z-.05+.25*t)/R;return ss(.04,.1,t)*(1-ss(.95,1,t))*ss(-70,-56,a)*(1-ss(-14,-4,a))});
// Schulterblatt: schließt die Lücke zwischen Rumpf und Oberarm
under(geo((v,u)=>{const a=v*PI,b=u*2*PI;return V(1.5+.46*sin(a)*sin(b),14.2+.36*cos(a),-.2+.36*sin(a)*cos(b))},30,40,1,0,()=>1),1);
const blob=(x,y,z,a,b,c,rx=0,ry=0,rz=0)=>{const g=new T.SphereGeometry(1,28,20);g.scale(a,b,c);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g};
both(blob(1.08,4.98,.5,.25,.3,.16));both(blob(1.1,4.35,.42,.14,.3,.1));
const kn=(a,b,r0,r1)=>{const q=limb(V(...a),V(...b)),l=V(...a).distanceTo(V(...b));return lin(q,[[-r0/l,.01],[-.6*r0/l,r0*.8],[0,r0],[.5,(r0+r1)/2],[1,r1],[1+.6*r1/l,r1*.8],[1+r1/l,.01]],22)};
// Hals und Kopf
under(geo((v,u)=>{const y=14.6+v*1.7,r=.54+.12*(1-ss(0,.45,v));return V(sin(u*2*PI)*r,y,cos(u*2*PI)*r*.92-.06-.06*v)},50,72,1,0,()=>1));
{const g=new T.SphereGeometry(1,56,44),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const lo=ss(.1,-1,y),f=ss(-.1,.9,z);
 x*=.8*(1-.24*lo);const zz=z*(z>0?.88:.98)*(1-.12*lo*(z<0?2.2:0));let Y=y*1.22;
 let q=zz+f*lo*.1;q+=.17*Math.exp(-((x/.13)**2+((Y+.13)/.2)**2))*(z>0);q-=.07*Math.exp(-(((abs(x)-.29)/.17)**2+((Y-.1)/.13)**2))*(z>0);q+=.05*Math.exp(-((x/.2)**2+((Y+.55)/.09)**2))*(z>0);q+=.06*Math.exp(-((x/.2)**2+((Y+.98)/.16)**2))*(z>0);p.setXYZ(i,x,Y+16.78,q)}g.computeVertexNormals();put(g,white)}
both(blob(.78,16.68,-.08,.09,.25,.16,.15,.3));
// Hand in anatomischer Grundstellung: Handfläche nach vorn, Daumen außen
{const turn=g=>both(g.translate(-3.42,0,-.3).rotateY(PI/2).translate(3.4,0,.27)),hb=(a,b,r0,r1)=>turn(kn(a,b,r0,r1));turn(blob(3.42,8.62,.3,.17,.52,.36,0,0,.2));
 [[.16,.12],[.03,0],[-.12,-.12],[-.26,-.22]].forEach(([z],i)=>{const l=[.92,1.02,.95,.75][i],zz=.3+z*1.15+.08;hb([3.46,8.28,zz],[3.42,8.28-l*.5,zz+.03],.095,.088);hb([3.42,8.28-l*.5,zz+.03],[3.33,8.28-l,zz+.05],.088,.07)});
 hb([3.36,8.8,.52],[3.32,8.4,.78],.13,.1);hb([3.32,8.4,.78],[3.33,8.08,.86],.1,.08)}
// Fuß
both(geo((v,u)=>{const z=-.62+v*2.05,[w,hh]=ip([[.05,.1],[.27,.62],[.3,.74],[.33,.62],[.39,.42],[.43,.28],[.36,.18],[.1,.08]],v),a=u*2*PI;return V(1.2+v*.16+sin(a)*w,max(.02,hh*.5+cos(a)*hh*.52),z)},36,28,1,0,()=>1));
[[1.08,.15,1.42,.13],[1.27,.12,1.45,.09],[1.42,.11,1.39,.085],[1.55,.1,1.3,.08],[1.67,.1,1.18,.075]].forEach(([x,y,z,r])=>both(blob(x,y,z,r,r*.95,r*1.9)));
// Sehnen
const TE=new T.MeshStandardMaterial({color:TENDON,roughness:.55,side:T.DoubleSide});
[tube(TH,[[.2,90,7,.6,.99],[.45,96,7,.55,.99],[.75,96,7,.45,.84],[.95,82,7,.4,.62],[1.05,62,6,.36,.52]],{wide:.8}),tube(SH,[[.44,180,24,.22,.58],[.58,180,18,.2,.5],[.75,180,13,.2,.4],[.9,180,12,.2,.36],[1.03,180,14,.2,.42]],{wide:1})].forEach(g=>{put(g,TE,0);put(g,TE,1)});

// ---------- Muskeln ----------
const X=M.map((m,id)=>{const mt=new T.MeshStandardMaterial({color:'#fff',vertexColors:true,map:fib,bumpMap:bmp,bumpScale:1.4,roughness:.58,side:T.DoubleSide,transparent:true}),ms=[],gs=m[5](),cols=[];
 for(const g of gs){const at=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3);cols.push({at,k:g.userData.c,p:g.attributes.position});g.computeBoundingSphere();for(const mi of[0,1]){const e=put(g,mt,mi);e.geometry.setAttribute('color',at);e.userData.id=id;ms.push(e)}}
 const g=gs[m[0].startsWith('Rectus abd')?1:0],i=g.userData.a,p=V().fromBufferAttribute(g.attributes.position,i),n=V().fromBufferAttribute(g.attributes.normal,i),ref=V(p.x>1.75&&p.y<14.6?p.x-(p.y>11.45?UA((14.3-p.y)/2.85,0,0).x:FA((11.45-p.y)/2.35,0,0).x):p.y<9?p.x-1.05:p.x,0,p.z);if(n.dot(ref)<0)n.negate();
 return{la:m[0],de:m[1],g:m[2],own:SHADE[m[3]],fn:m[4],mt,ms,cols,col:null,p,n,id,hid:false,front:n.z>-.15}});
[X.filter(x=>x.front),X.filter(x=>!x.front)].forEach(a=>a.sort((p,q)=>q.p.y-p.p.y).forEach((x,i)=>x.side=i%2?1:-1));

// Nächster Muskelpunkt für jeden Körperpunkt (einmal beim Start, über ein Raster)
{const C=.4,grid=new Map(),key=(a,b,c)=>(a+64)*65536+(b+64)*256+c+64;
 for(const x of X)for(const{k,p}of x.cols)for(let i=0;i<p.count;i+=2){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),q=key(floor(a/C),floor(b/C),floor(c/C));let l=grid.get(q);if(!l)grid.set(q,l=[]);l.push(a,b,c,x.id,k[i*3+1])}
 for(const s of BASE){const n=s.p.count;s.id=new Int16Array(n).fill(-1);s.t=new Float32Array(n);s.f=new Float32Array(n);s.b=new Float32Array(n);
  for(let i=0;i<n;i++){const a=abs(s.p.getX(i)),b=s.p.getY(i),c=s.p.getZ(i),ia=floor(a/C),ib=floor(b/C),ic=floor(c/C);let d=FAR*FAR;
   for(let u=-2;u<3;u++)for(let v=-2;v<3;v++)for(let w=-2;w<3;w++){const l=grid.get(key(ia+u,ib+v,ic+w));if(l)for(let j=0;j<l.length;j+=5){const e=(l[j]-a)**2+(l[j+1]-b)**2+(l[j+2]-c)**2;if(e<d){d=e;s.id[i]=l[j+3];s.t[i]=l[j+4]}}}
   s.f[i]=1-ss(NEAR,FAR,d**.5);if(s.bone)s.b[i]=s.bone(a,b,c)}}}
// Farben setzen: colorOf(Muskel) liefert den Farbton. Hier lassen sich später trainierte Muskeln einfärben.
const q=new T.Color();
// Farbgrenzen auf dem Körper weichzeichnen, damit keine Zacken entstehen
const soften=s=>{const m=s.m,n=s.at.count,a=s.at.array;for(let k=0;k<5;k++){const b=a.slice();for(let i=0;i<n;i++){const c=i%m,l=c?i-1:i+m-2,r=c<m-1?i+1:i-m+2,u=i>=m?i-m:i,d=i+m<n?i+m:i;for(let j=0;j<3;j++)a[i*3+j]=(b[i*3+j]*2+b[l*3+j]+b[r*3+j]+b[u*3+j]+b[d*3+j])/6}}};
const recolor=colorOf=>{for(const x of X){const c=colorOf(x);if(x.col==c)continue;x.col=c;for(const{at,k}of x.cols){for(let i=0;i<at.count;i++){q.copy(c).lerp(c==PALE?SKIN:TENDON,k[i*3+1]*.7).multiplyScalar(k[i*3]);at.setXYZ(i,q.r,q.g,q.b)}at.needsUpdate=true}}
 for(const s of BASE){for(let i=0;i<s.at.count;i++){const x=X[s.id[i]];if(!x||x.hid)q.copy(SKIN);else{q.copy(x.col).lerp(x.col==PALE?SKIN:TENDON,s.t[i]*.7).multiplyScalar(FURROW);const f=s.f[i]*(!grp||x.g==grp?1:.12);q.lerp(SKIN,1-f)}if(s.b[i]&&(!x||!x.hid))q.lerp(BONE,s.b[i]*(!grp||x?.g==grp?1:.12));s.at.setXYZ(i,q.r,q.g,q.b)}soften(s);s.at.needsUpdate=true}};


const setBody=hex=>{SKIN.set(hex);white.color.copy(SKIN);PALE.copy(SKIN).multiplyScalar(.66);BONE.copy(SKIN).multiplyScalar(.9);TE.color.copy(BONE);X.forEach(x=>x.col=null)};
setBody('#f3f1ec');
return{T,sc,cam,mod,rig,X,BASE,flesh,fib,bmp,white,TE,recolor,PALE,setBody}};

export function createMuscleModel(THREE,canvas,{onPick}={}){
live?.dispose();
const ren=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});   // wirft einen Fehler ohne WebGL
const{T,sc,cam,mod,rig,X,BASE,flesh,fib,bmp,recolor,PALE,setBody}=world??=build(THREE);
const{sin,cos,PI,abs,max,min,hypot}=Math,grp=null;
ren.setPixelRatio(min(2,devicePixelRatio));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
let colorFn=()=>null,reveal=[],sel=null,yaw=0,goal=null,zoom=1,cy=9.05,raf=0,dead=false,W=1,H=1;const pit=.03,hexes=new Map();
const paint=()=>{const own=MUSCLES.map(m=>colorFn(m.id)||null),at=id=>own[MUSCLES.findIndex(m=>m.id==id)],clear=new Set();
 recolor(x=>{const h=own[x.id];if(!h)return PALE;if(!hexes.has(h))hexes.set(h,new T.Color(h));return hexes.get(h)});
 for(const d in COVER)for(const c of COVER[d])if(sel==d||reveal.includes(d)||(at(d)&&!at(c)&&sel!=c))clear.add(c);
 for(const x of X){const id=MUSCLES[x.id].id,c=clear.has(id);x.mt.opacity=c?.22:1;x.mt.depthWrite=!c;x.ms.forEach(m=>m.castShadow=!c);x.mt.emissive.copy(x.col);x.mt.emissiveIntensity=sel==id?.45:0}};
const place=(a,asp)=>{const D=46*zoom*max(1,.42/asp);cam.aspect=asp;cam.updateProjectionMatrix();cam.position.set(sin(a)*cos(pit)*D,cy+sin(pit)*D,cos(a)*cos(pit)*D);cam.lookAt(0,cy,0);rig.rotation.y=a};
const frame=()=>{raf=0;if(dead)return;if(goal!=null){yaw+=(goal-yaw)*.18;if(abs(goal-yaw)<.004){yaw=goal;goal=null}}place(yaw,W/H);ren.render(sc,cam);if(goal!=null)wake()};
const wake=()=>{if(!raf&&!dead)raf=requestAnimationFrame(frame)};
const resize=()=>{if(dead)return;W=max(1,canvas.clientWidth);H=max(1,canvas.clientHeight);ren.setSize(W,H,false);if(raf)cancelAnimationFrame(raf);frame()};
// Trifft ein Tipp eine Furche, zählt der nächstgelegene Muskel
const hitMuscle=h=>{if(!h)return;if(h.object.userData.id!=null)return X[h.object.userData.id];if(h.object.material!=flesh)return;
 const at=h.object.geometry.attributes.color,s=BASE.find(s=>s.at==at),x=X[s.id[h.face.a]];return x&&!x.hid&&s.f[h.face.a]>.5&&s.b[h.face.a]<.5&&(!grp||x.g==grp)?x:undefined};
const cv=canvas,pt=new Map(),ray=new T.Raycaster(),ac=new AbortController(),on=(t,f)=>cv.addEventListener(t,f,{signal:ac.signal});let mv=0,pd=0;
cv.style.touchAction='pan-y';
on('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);mv=pt.size==1?0:99;pd=0;goal=null});
on('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pt.set(e.pointerId,[e.clientX,e.clientY]);mv+=abs(dx)+abs(dy);
 if(pt.size==1)yaw-=dx*.01;else{const[a,b]=[...pt.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=min(1.2,max(.3,zoom*pd/d));pd=d;cy=min(16,max(2,cy+dy*.01*zoom))}wake()});
on('pointerup',e=>{if(!pt.delete(e.pointerId))return;pd=0;if(mv<7&&onPick){const r=cv.getBoundingClientRect();cam.updateMatrixWorld();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
 const x=hitMuscle(ray.intersectObjects(mod.children.filter(o=>o.userData.id==null||X[o.userData.id].mt.opacity==1))[0]);onPick(x?MUSCLES[x.id].id:null)}});
on('pointercancel',e=>{pt.delete(e.pointerId);pd=0});
const api={
 // fn(id) liefert Hex-Farbe oder null. opt.reveal: ids tiefer Muskeln, deren Deckschicht durchscheinen soll
 setColors(fn,opt={}){colorFn=fn||(()=>null);reveal=opt.reveal||[];paint();wake()},
 setBody(hex){setBody(hex);paint();wake()},
 setView(v,animate=true){const t=VIEWS[v];if(t==null)return;goal=t+2*PI*Math.round((yaw-t)/(2*PI));if(!animate||matchMedia('(prefers-reduced-motion:reduce)').matches){yaw=goal;goal=null}zoom=1;cy=9.05;wake()},
 select(id){sel=id||null;paint();wake()},
 resize,
 // Standbild als PNG-Data-URL mit den aktuellen Farben, z. B. für Übungslisten
 snapshot(v='vorn',w=240,h=480){const o=[zoom,cy],pr=ren.getPixelRatio();zoom=1;cy=9.05;ren.setPixelRatio(1);ren.setSize(w,h,false);place(VIEWS[v]??0,w/h);ren.render(sc,cam);const url=canvas.toDataURL('image/png');[zoom,cy]=o;ren.setPixelRatio(pr);resize();return url},
 dispose(){if(dead)return;dead=true;if(live==api)live=null;cancelAnimationFrame(raf);ac.abort();
  mod.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});fib.dispose();bmp.dispose();rig.traverse(o=>o.shadow?.map&&(o.shadow.map.dispose(),o.shadow.map=null));ren.dispose();ren.forceContextLoss()}};
live=api;setBody('#f3f1ec');paint();resize();return api}
