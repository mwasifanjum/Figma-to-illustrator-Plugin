// themeColors:true makes Figma put figma-light / figma-dark on the UI's <html> (and keep it in sync
// when the user changes the app theme), which the panel's "Auto" theme mode follows.
figma.showUI(__html__, { width: 450, height: 650, title: "Figma to Illustrator / Affinity", themeColors: true });

/* FP-ENGINE:BEGIN */
(()=>{function pt(t){let i=/([MLHVCSQTZmlhvcsqtz])|(-?\d*\.?\d+(?:[eE][-+]?\d+)?)/g,r=[],e;for(;e=i.exec(t);)e[1]?r.push(e[1]):r.push(parseFloat(e[2]));return r}function Z(t){if(!t||typeof t!="string")return null;let i=pt(t);if(i.length===0)return null;let r=[],e=0,n=0,l=0,c=0,f=!1,m=!1,g=null,h=null,E=(o,d)=>{let S=r[r.length-1];S&&(S.rx=o,S.ry=d)},b=0,H="";for(;b<i.length;){let o=i[b];if(typeof o=="string"&&(H=o,b++),H==="")return null;let d=H.toUpperCase(),S=H!==d;if(d==="Z"){if(m=!0,e=l,n=c,b++,b<i.length)return null;continue}if(d==="M"){if(f)return null;let s=i[b],y=i[b+1];if(typeof s!="number"||typeof y!="number")return null;b+=2,e=S?e+s:s,n=S?n+y:y,l=e,c=n,r.push({ax:e,ay:n,lx:e,ly:n,rx:e,ry:n}),f=!0,g=null,h=null,H=S?"l":"L";continue}if(!f)return null;if(d==="L"){let s=i[b],y=i[b+1];if(typeof s!="number"||typeof y!="number")return null;b+=2,e=S?e+s:s,n=S?n+y:y,r.push({ax:e,ay:n,lx:e,ly:n,rx:e,ry:n}),g=null,h=null}else if(d==="H"){let s=i[b];if(typeof s!="number")return null;b+=1,e=S?e+s:s,r.push({ax:e,ay:n,lx:e,ly:n,rx:e,ry:n}),g=null,h=null}else if(d==="V"){let s=i[b];if(typeof s!="number")return null;b+=1,n=S?n+s:s,r.push({ax:e,ay:n,lx:e,ly:n,rx:e,ry:n}),g=null,h=null}else if(d==="C"){let s=i.slice(b,b+6);if(s.length<6||s.some(x=>typeof x!="number"))return null;b+=6;let[y,A,p,N,F,R]=s,M=S?e+y:y,a=S?n+A:A,u=S?e+p:p,v=S?n+N:N,T=S?e+F:F,W=S?n+R:R;E(M,a),r.push({ax:T,ay:W,lx:u,ly:v,rx:T,ry:W}),g={x:u,y:v},h=null,e=T,n=W}else if(d==="S"){let s=i.slice(b,b+4);if(s.length<4||s.some(T=>typeof T!="number"))return null;b+=4;let[y,A,p,N]=s,F=S?e+y:y,R=S?n+A:A,M=S?e+p:p,a=S?n+N:N,u=g?2*e-g.x:e,v=g?2*n-g.y:n;E(u,v),r.push({ax:M,ay:a,lx:F,ly:R,rx:M,ry:a}),g={x:F,y:R},h=null,e=M,n=a}else if(d==="Q"){let s=i.slice(b,b+4);if(s.length<4||s.some(x=>typeof x!="number"))return null;b+=4;let[y,A,p,N]=s,F=S?e+y:y,R=S?n+A:A,M=S?e+p:p,a=S?n+N:N,u=e+2/3*(F-e),v=n+2/3*(R-n),T=M+2/3*(F-M),W=a+2/3*(R-a);E(u,v),r.push({ax:M,ay:a,lx:T,ly:W,rx:M,ry:a}),h={x:F,y:R},g=null,e=M,n=a}else if(d==="T"){let s=i.slice(b,b+2);if(s.length<2||s.some(T=>typeof T!="number"))return null;b+=2;let[y,A]=s,p=S?e+y:y,N=S?n+A:A,F=h?2*e-h.x:e,R=h?2*n-h.y:n,M=e+2/3*(F-e),a=n+2/3*(R-n),u=p+2/3*(F-p),v=N+2/3*(R-N);E(M,a),r.push({ax:p,ay:N,lx:u,ly:v,rx:p,ry:N}),h={x:F,y:R},g=null,e=p,n=N}else return null}return r.length<2?null:{points:r,closed:m}}function it(t,i){let r=(e,n)=>[i[0][0]*e+i[0][1]*n+i[0][2],i[1][0]*e+i[1][1]*n+i[1][2]];return t.map(e=>{let[n,l]=r(e.ax,e.ay),[c,f]=r(e.lx,e.ly),[m,g]=r(e.rx,e.ry);return{ax:n,ay:l,lx:c,ly:f,rx:m,ry:g}})}function K(t){if(!t||typeof t!="string")return[];let i=t.split(/(?=[Mm])/).map(r=>r.trim()).filter(r=>r.length>0);return i.length>0?i:[t]}function gt(t){let i=0;for(let r=0;r<t.length;r++){let e=t[r],n=t[(r+1)%t.length];i+=e.ax*n.ay-n.ax*e.ay}return i/2}function mt(t,i){let r=!1;for(let e=0,n=i.length-1;e<i.length;n=e++){let l=i[e].ax,c=i[e].ay,f=i[n].ax,m=i[n].ay;c>t.ay!=m>t.ay&&t.ax<(f-l)*(t.ay-c)/(m-c+(m-c===0?1e-9:0))+l&&(r=!r)}return r}function dt(t){return{points:t.points.slice().reverse().map(r=>({ax:r.ax,ay:r.ay,lx:r.rx,ly:r.ry,rx:r.lx,ry:r.ly})),closed:t.closed}}function rt(t){let i=t.length,r=t.map(n=>gt(n.points)),e=new Array(i);for(let n=0;n<i;n++){let l=t[n];if(!isFinite(r[n])||Math.abs(r[n])<1e-9){e[n]=l;continue}let c=0;for(let g=0;g<i;g++)g===n||!t[g].points||t[g].points.length<3||mt(l.points[0],t[g].points)&&c++;let f=c%2===0,m=r[n]>0;e[n]=f!==m?dt(l):l}return e}var Y="fpFullRes",st="FramePress Full-res Sources";function _(t){try{let i=t.getPluginData(Y);return i?JSON.parse(i):null}catch{return null}}function at(t){return!("fills"in t)||!Array.isArray(t.fills)?null:t.fills.find(r=>r.type==="IMAGE"&&r.visible!==!1)?.imageHash??null}async function Q(t){let i=at(t);if(!i)return null;let r=figma.getImageByHash(i);return r?await r.getSizeAsync():null}async function xt(){let t=figma.root.children.find(i=>i.name===st);return t||(t=figma.createPage(),t.name=st),await t.loadAsync(),t}async function ot(t){let i=await figma.getNodeByIdAsync(t.nodeId);if(!i||i.removed||!("fills"in i))throw new Error("That layer no longer exists.");let r=await Q(i);if(!r)throw new Error("That layer has no image to link a full-resolution original to.");let e=r.width/r.height,n=t.fullWidth/t.fullHeight;if(Math.abs(e-n)/e>.02)throw new Error(`The original is ${t.fullWidth}x${t.fullHeight}, but this layer's image is ${r.width}x${r.height}. They have different proportions, so it is not the same picture.`);let l=await xt(),c=_(i);if(c){let h=await figma.getNodeByIdAsync(c.sourceId);h&&!h.removed&&h.remove()}let f=0;for(let h of l.children)f=Math.max(f,h.y+h.height+200);let m=figma.createFrame();m.name=`Full-res source: ${i.name}`,m.resize(t.fullWidth,t.fullHeight),m.x=0,m.y=f,m.fills=[],m.clipsContent=!0,l.appendChild(m);for(let h of t.tiles){let E=figma.createRectangle();E.name=`Tile ${h.x},${h.y}`,m.appendChild(E),E.x=h.x,E.y=h.y,E.resize(h.w,h.h);let b=figma.createImage(h.bytes);E.fills=[{type:"IMAGE",imageHash:b.hash,scaleMode:"FILL"}]}let g={sourceId:m.id,previewWidth:r.width,previewHeight:r.height,fullWidth:t.fullWidth,fullHeight:t.fullHeight,format:t.format};i.setPluginData(Y,JSON.stringify(g)),m.setPluginData("fpFullResFor",i.id)}async function U(t){let i=_(t);if(!i)return null;try{let r=await figma.getNodeByIdAsync(i.sourceId);if(!r||r.removed||!("children"in r))return null;let e=[];for(let n of r.children){if(n.type!=="RECTANGLE")continue;let l=at(n),c=l?figma.getImageByHash(l):null;c&&e.push({x:n.x,y:n.y,w:n.width,h:n.height,buffer:await c.getBytesAsync()})}return e.length===0?null:{previewWidth:i.previewWidth,previewHeight:i.previewHeight,fullWidth:i.fullWidth,fullHeight:i.fullHeight,format:i.format,tiles:e}}catch(r){return console.warn("Could not read the full-resolution source for",t.id,r),null}}async function tt(t){let i=[t];"findAllWithCriteria"in t&&i.push(...t.findAllWithCriteria({pluginData:{keys:[Y]}}));let r=new Set,e=[];for(let n of i){if(r.has(n.id)||!_(n))continue;r.add(n.id);let l=await U(n);l&&e.push(l)}return e}function bt(t){return t==="CropMarks"||t==="TrimBox"||t.startsWith("[Bleed")||t.startsWith("[Margin")}async function V(t,i,r,e="idml"){if(!t.visible)return null;let n=1,l=1;if("absoluteTransform"in t){let a=t.absoluteTransform;n=Math.sqrt(a[0][0]*a[0][0]+a[1][0]*a[1][0]),l=Math.sqrt(a[0][1]*a[0][1]+a[1][1]*a[1][1])}let c=Pt(t),f=t.absoluteTransform,m={x:(c?Math.min(f[0][2],f[0][2]+f[0][0]*t.width):f[0][2])-i.x,y:(c?Math.min(f[1][2],f[1][2]+f[1][1]*t.height):f[1][2])-i.y,w:t.width*n,h:t.height*l},g=c?0:Math.atan2(t.absoluteTransform[1][0],t.absoluteTransform[0][0])*180/Math.PI;if(e==="idml"&&(t.type==="FRAME"||t.type==="COMPONENT"||t.type==="INSTANCE")&&!c&&"absoluteBoundingBox"in t&&t.absoluteBoundingBox){let a=Math.round(g/90),u=t.absoluteTransform;if(a!==0&&Math.abs(g-a*90)<.05&&u[0][0]*u[1][1]-u[0][1]*u[1][0]>0){let v=t.absoluteBoundingBox;m.x=v.x-i.x,m.y=v.y-i.y,Math.abs(a)%2===1&&(m.w=t.height*l,m.h=t.width*n)}}let h=!1;if("absoluteTransform"in t){let a=t.absoluteTransform,u=a[0][0]*a[1][1]-a[0][1]*a[1][0];h=!c&&(u<0||Math.abs(g)>.05)}let E="opacity"in t?t.opacity:1,b="blendMode"in t?String(t.blendMode):"NORMAL",H;"cornerRadius"in t&&typeof t.cornerRadius=="symbol"&&"topLeftRadius"in t&&(H={tl:t.topLeftRadius||0,tr:t.topRightRadius||0,br:t.bottomRightRadius||0,bl:t.bottomLeftRadius||0});let o={type:"rect",id:t.id,name:t.name,bounds:m,rotation:g,opacity:E,blendMode:b,fills:await Nt(t),strokes:await Rt(t),effects:"effects"in t?Mt(t.effects,n,l):[],clipContent:"clipsContent"in t?!!t.clipsContent:!1,strokeAlign:"strokeAlign"in t?String(t.strokeAlign):"CENTER",cornerRadius:"cornerRadius"in t?typeof t.cornerRadius=="symbol"?"mixed":t.cornerRadius:0,cornerRadii:H},d=At(t),S=(t.type==="FRAME"||t.type==="COMPONENT"||t.type==="INSTANCE")&&!h,s="strokeWeight"in t&&typeof t.strokeWeight=="symbol"&&!S,y="strokeWeight"in t&&typeof t.strokeWeight=="symbol"&&S,A="cornerRadius"in t&&(t.cornerRadius!==0||typeof t.cornerRadius=="symbol"),p=o.effects.some(a=>a.visible&&(e==="pdf"||a.type!=="DROP_SHADOW"&&a.type!=="INNER_SHADOW"))||(globalThis.fpNeedsRaster&&globalThis.fpNeedsRaster(t));if(t.type==="TEXT"){o.type="text",o.textData=await Et(t,r,n,l),t.absoluteRenderBounds&&(o.pdfBounds={x:(t.absoluteRenderBounds.x-i.x)*n,y:(t.absoluteRenderBounds.y-i.y)*l,w:t.absoluteRenderBounds.width*n,h:t.absoluteRenderBounds.height*l});try{let a=await t.exportAsync({format:"PNG",constraint:{type:"SCALE",value:4}});a&&a.length>0&&(o.image={dpi:288,buffer:a,format:"png"})}catch{console.warn(`[SceneWalker] Failed to export PNG for text node ${t.id}`)}}else if(t.type==="RECTANGLE"&&!h&&!p)o.type="rect";else if(t.type==="ELLIPSE"&&!h&&!p)o.type="ellipse";else if(d&&!(St(t)&&!("isMask"in t&&t.isMask))||s||t.type==="STAR"||t.type==="POLYGON"||t.type==="BOOLEAN_OPERATION"||t.type==="VECTOR"||t.type==="LINE"||(t.type==="RECTANGLE"||t.type==="ELLIPSE")&&(h||p)){let a=!1,u=[];if((t.type==="VECTOR"||t.type==="LINE"||t.type==="STAR"||t.type==="POLYGON"||t.type==="BOOLEAN_OPERATION")&&"vectorPaths"in t&&Array.isArray(t.vectorPaths))for(let x of t.vectorPaths)for(let P of K(x.data))u.push({d:P,rule:x.windingRule});u.length===0&&t.type==="LINE"&&"width"in t&&typeof t.width=="number"&&isFinite(t.width)&&t.width>0&&u.push({d:`M 0 0 L ${t.width} 0`,rule:"NONZERO"});let v=x=>it(x,t.absoluteTransform).map(P=>({ax:P.ax-i.x,ay:P.ay-i.y,lx:P.lx-i.x,ly:P.ly-i.y,rx:P.rx-i.x,ry:P.ry-i.y})),T="fills"in t&&Array.isArray(t.fills)&&t.fills.some(x=>x.type==="IMAGE"&&x.visible!==!1),W="fills"in t&&Array.isArray(t.fills)&&t.fills.some(x=>x.type.startsWith("GRADIENT")&&x.visible!==!1)&&!t.fills.some(x=>x.type==="SOLID"&&x.visible!==!1);if((T||W||p)&&(u.length=0),u.length===1){let x=Z(u[0].d),P=e==="pdf"&&x&&!x.closed;if(x&&!P){let I=v(x.points);if(o.type="vectorpath",o.vectorGeometry={points:I,closed:x.closed},a=!0,!x.closed){try{let w=t.vectorNetwork;t.type==="VECTOR"&&w&&Array.isArray(w.vertices)&&w.vertices.length>=2?(o.startCap=w.vertices[0].strokeCap,o.endCap=w.vertices[w.vertices.length-1].strokeCap):"strokeCap"in t&&typeof t.strokeCap=="string"&&(o.startCap=t.strokeCap,o.endCap=t.strokeCap)}catch{}let C=new Set(["ARROW_LINES","ARROW_EQUILATERAL","TRIANGLE_FILLED","DIAMOND_FILLED","CIRCLE_FILLED"]);if(o.startCap&&C.has(o.startCap)||o.endCap&&C.has(o.endCap))try{let w=t.strokeGeometry;if(Array.isArray(w)&&w.length>0){let O=[];for(let L of w)for(let D of K(L.data))O.push({d:D,rule:L.windingRule});let k=[],B=!0;for(let L of O){let D=Z(L.d);if(!D){B=!1;break}k.push({points:v(D.points),closed:!0})}B&&k.length>0&&(o.strokeOutlineGeometry={points:k[0].points,closed:!0,compound:k})}}catch{}}}}else if(u.length>1){let x=[],P=!0;for(let I of u){let C=Z(I.d);if(!C){P=!1;break}x.push(C)}if(P&&x.length>0){let I=Array.isArray(o.fills)&&o.fills.some(k=>k&&k.opacity>0),C=x.filter(k=>k.closed).length,w=C===x.length,O=C>0;if(w||I&&!O){let k=x.map(D=>({points:v(D.points),closed:I?!0:D.closed})),L=u.some(D=>D.rule==="EVENODD")?rt(k):k;o.type="vectorpath",o.vectorGeometry={points:L[0].points,closed:L[0].closed,compound:L},a=!0}else if(!I&&!O&&e!=="pdf"){let k=x.map(B=>({points:v(B.points),closed:!1}));o.type="vectorpath",o.vectorGeometry={points:k[0].points,closed:!1,multiSubpaths:k},a=!0}}}if(!a)try{let x=await t.exportAsync({format:"PDF"});o.type="vector",o.pdf={buffer:x},t.absoluteRenderBounds&&(o.bounds={x:t.absoluteRenderBounds.x-i.x,y:t.absoluteRenderBounds.y-i.y,w:t.absoluteRenderBounds.width,h:t.absoluteRenderBounds.height})}catch(x){console.warn(`Failed to export PDF for vector node ${t.id}`,x)}}else if(t.type==="FRAME"||t.type==="GROUP"||t.type==="COMPONENT"||t.type==="INSTANCE"){let a=t.children,u=a.some(P=>"isMask"in P&&P.isMask)&&ft(t),v=!u&&a.some(P=>"isMask"in P&&P.isMask),T=e==="pdf"&&o.effects.some(P=>P.visible&&(P.type==="DROP_SHADOW"||P.type==="INNER_SHADOW")),W=e==="idml"&&t.type!=="GROUP"&&a.filter(P=>P.visible&&"blendMode"in P&&P.blendMode!=="NORMAL"&&P.blendMode!=="PASS_THROUGH"&&"fills"in P&&Array.isArray(P.fills)&&P.fills.some(I=>I.visible!==!1&&I.type.startsWith("GRADIENT"))).length>0,x=!1;if(v||T||W||(globalThis.fpNeedsRaster&&globalThis.fpNeedsRaster(t))){let P=w=>"layoutMode"in w&&w.layoutMode&&w.layoutMode!=="NONE"||"children"in w&&w.children.some(P),I=e==="idml"&&"findAll"in t&&!P(t)?t.findAll(w=>w.type==="TEXT"&&w.visible):[],C=[];try{for(let O of I)O.visible=!1,C.push(O);let w;try{w=await t.exportAsync({format:"PDF"})}finally{for(let O of C)O.visible=!0}if(o.type="image",o.pdf={buffer:w},t.absoluteRenderBounds&&(o.bounds={x:t.absoluteRenderBounds.x-i.x,y:t.absoluteRenderBounds.y-i.y,w:t.absoluteRenderBounds.width,h:t.absoluteRenderBounds.height}),I.length>0){let O=[];for(let L of I){let D=await V(L,i,r,e);D&&O.push(D)}let k={...o,rasterHideNodeIds:I.map(L=>L.id)},B=await tt(t);B.length>0&&(k.pdfFullRes=B),o.type="group",o.pdf=void 0,o.fills=[],o.strokes=[],o.effects=[],o.children=[k,...O]}x=!0}catch(w){console.warn(`[SceneWalker] Failed to export masked/shadowed group ${t.id} as PDF, falling back to unclipped children`,w)}}if(!x){o.type=t.type==="FRAME"?"rect":"group";let P=[];for(let I of a){if(bt(I.name)||u&&"isMask"in I&&I.isMask)continue;let C=await V(I,i,r,e);C&&P.push(C)}if(o.children=P,y){let I=o.strokes[0];if(o.strokes=[],I){let C=t,w=[["top",C.strokeTopWeight||0],["right",C.strokeRightWeight||0],["bottom",C.strokeBottomWeight||0],["left",C.strokeLeftWeight||0]],O=String(C.strokeAlign||"INSIDE"),{x:k,y:B,w:L,h:D}=m;for(let[z,nt]of w){if(nt<=0)continue;let G=nt*(z==="top"||z==="bottom"?l:n),$=O==="INSIDE"?0:O==="OUTSIDE"?G:G/2,q=k,J=B,j=L,X=D;z==="top"?(J=B-$,X=G):z==="bottom"?(J=B+D-G+$,X=G):z==="left"?(q=k-$,j=G):(q=k+L-G+$,j=G),o.children.push({type:"rect",id:t.id+":border-"+z,name:t.name+" border "+z,bounds:{x:q,y:J,w:j,h:X},rotation:0,opacity:1,blendMode:"NORMAL",fills:[{type:"SOLID",color:I.color,opacity:I.opacity,styleName:I.styleName}],strokes:[],effects:[],clipContent:!1,strokeAlign:"CENTER",cornerRadius:0})}}}}}let F=!(e!=="pdf"&&(o.type==="rect"||o.type==="ellipse")&&"fills"in t&&Array.isArray(t.fills)&&t.fills.some(a=>(a.type==="GRADIENT_LINEAR"||a.type==="GRADIENT_RADIAL")&&a.visible)&&!t.fills.some(a=>(a.type==="IMAGE"||a.type==="GRADIENT_ANGULAR")&&a.visible))&&o.type!=="vectorpath"&&"fills"in t&&Array.isArray(t.fills)&&t.fills.some(a=>(a.type==="IMAGE"||a.type.startsWith("GRADIENT"))&&a.visible),R="fills"in t&&Array.isArray(t.fills)&&t.fills.some(a=>a.type==="IMAGE"&&a.visible),M=Math.min(m.w,m.h)<15;if(F&&!R&&M&&(t.type==="RECTANGLE"||t.type==="ELLIPSE")&&!A&&!h&&(F=!1),F&&t.type!=="FRAME"&&t.type!=="GROUP"&&t.type!=="COMPONENT"&&t.type!=="INSTANCE"&&!d&&!s)try{let a=await t.exportAsync({format:"PDF"});o.type="image",o.pdf={buffer:a},t.absoluteRenderBounds&&(o.bounds={x:t.absoluteRenderBounds.x-i.x,y:t.absoluteRenderBounds.y-i.y,w:t.absoluteRenderBounds.width,h:t.absoluteRenderBounds.height})}catch(a){console.warn(`[SceneWalker] Failed to export PDF for image-filled node ${t.id}`,a);let u=await lt(t);u&&(o.type="image",o.image={dpi:300,buffer:u.buffer,format:u.format})}else if(F){let a=await lt(t);a&&(o.type="image",o.image={dpi:300,buffer:a.buffer,format:a.format})}if(o.pdf){let a=await tt(t);a.length>0&&(o.pdfFullRes=a)}else if(_(t)){let a=await U(t);a&&(o.fullRes=a)}return o}function Pt(t){if(t.type!=="RECTANGLE"&&t.type!=="ELLIPSE")return!1;let i=t.absoluteTransform;if(Math.abs(i[0][1])>1e-4||Math.abs(i[1][0])>1e-4||i[0][0]>0&&i[1][1]>0)return!1;let r=t.fills;if(r===figma.mixed||!Array.isArray(r)||r.some(e=>e.visible!==!1&&e.type!=="SOLID")||typeof t.cornerRadius=="symbol"||t.effects.some(e=>e.visible))return!1;if(t.type==="ELLIPSE"){let e=t.arcData;if(e&&(e.innerRadius>0||Math.abs(e.endingAngle-e.startingAngle-Math.PI*2)>1e-4))return!1}return!0}function St(t){return t.type==="FRAME"||t.type==="GROUP"||t.type==="COMPONENT"||t.type==="INSTANCE"}function At(t){if("isMask"in t&&t.isMask)return!0;if("children"in t){let i=t;return i.children.some(r=>"isMask"in r&&r.isMask)&&!ft(i)}return!1}function ut(t){let i=t.absoluteTransform;if(i&&(Math.abs(i[0][1])>1e-4||Math.abs(i[1][0])>1e-4))return!1;if(t.type==="RECTANGLE")return t.cornerRadius===0;if(t.type==="VECTOR"){let r=t.vectorPaths;if(!Array.isArray(r)||r.length!==1)return!1;let e=[];for(let n of r[0].data.matchAll(/([MLZ])\s*([^MLZ]*)/g)){if(n[1]==="Z")continue;let l=(n[2].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number);if(l.length!==2)return!1;e.push([l[0],l[1]])}if(/[^MLZ\d\s.eE+-]/.test(r[0].data)||e.length<4||e.length>5)return!1;for(let n=1;n<e.length;n++)if(Math.abs(e[n][0]-e[n-1][0])>.001&&Math.abs(e[n][1]-e[n-1][1])>.001)return!1;return!0}if("children"in t){let r=t.children.filter(e=>e.visible);return r.length===1&&ut(r[0])}return!1}function ft(t){let i=t.children.filter(r=>"isMask"in r&&r.isMask);if(i.length===0)return!1;for(let r of i){let e=r.absoluteBoundingBox;if(!e||!ut(r))return!1;for(let n of t.children){if(n===r||"isMask"in n&&n.isMask||!n.visible)continue;let l=n.absoluteRenderBounds||n.absoluteBoundingBox;if(!l)continue;let c=1;if(l.x<e.x-c||l.y<e.y-c||l.x+l.width>e.x+e.width+c||l.y+l.height>e.y+e.height+c)return!1}}return!0}async function lt(t){if(!("fills"in t)||!Array.isArray(t.fills))return null;for(let i of t.fills)if(i.visible&&i.type==="IMAGE"&&i.imageHash)try{let r=figma.getImageByHash(i.imageHash);if(r){let e=await r.getBytesAsync(),n="png";return e.length>3&&e[0]===255&&e[1]===216&&e[2]===255&&(n="jpg"),{buffer:e,format:n}}}catch(r){console.warn(`[SceneWalker] Failed to get image bytes for hash ${i.imageHash}`,r)}return null}async function ct(t,i,r){let e=t.boundVariables?.color?.id;if(e)try{let l=await figma.variables.getVariableByIdAsync(e);if(l?.name)return l.name}catch(l){console.warn("Failed to resolve bound color variable",e,l)}let n=i[r];if(typeof n=="string"&&n)try{let l=await figma.getStyleByIdAsync(n);if(l?.name)return l.name}catch(l){console.warn("Failed to resolve color style",n,l)}}async function Nt(t){if(!("fills"in t)||!Array.isArray(t.fills))return[];let i=t.fills,r=[];for(let e of i)e.visible&&(e.type==="SOLID"?((e.opacity??1)>=1&&(e.blendMode??"NORMAL")==="NORMAL"&&(r.length=0),r.push({type:"SOLID",color:{r:e.color.r,g:e.color.g,b:e.color.b,a:e.opacity??1},opacity:e.opacity??1,styleName:await ct(e,t,"fillStyleId"),blendMode:e.blendMode})):(e.type==="GRADIENT_LINEAR"||e.type==="GRADIENT_RADIAL"||e.type==="GRADIENT_ANGULAR")&&r.push({type:e.type,gradient:{stops:e.gradientStops.map(n=>({position:n.position,color:{r:n.color.r,g:n.color.g,b:n.color.b,a:n.color.a}})),startX:e.gradientHandlePositions?.[0]?.x??0,startY:e.gradientHandlePositions?.[0]?.y??0,endX:e.gradientHandlePositions?.[1]?.x??1,endY:e.gradientHandlePositions?.[1]?.y??0,widthX:e.gradientHandlePositions?.[2]?.x,widthY:e.gradientHandlePositions?.[2]?.y},opacity:e.opacity??1,blendMode:e.blendMode}));return r}async function Rt(t){if(!("strokes"in t)||!Array.isArray(t.strokes)||t.strokes.length===0)return[];let i="strokeWeight"in t&&typeof t.strokeWeight=="number"?t.strokeWeight:1,r="strokeAlign"in t?String(t.strokeAlign):"CENTER",e="strokeCap"in t&&typeof t.strokeCap=="string"?String(t.strokeCap):"NONE",n="strokeJoin"in t&&typeof t.strokeJoin=="string"?String(t.strokeJoin):"MITER",l="dashPattern"in t&&Array.isArray(t.dashPattern)?t.dashPattern:[],c=[];for(let f of t.strokes)!f.visible||f.type!=="SOLID"||c.push({color:{r:f.color.r,g:f.color.g,b:f.color.b,a:f.opacity??1},weight:i,align:r,cap:e,join:n,dashPattern:l,opacity:f.opacity??1,styleName:await ct(f,t,"strokeStyleId")});return c}function Mt(t,i,r){if(!Array.isArray(t)||t.length===0)return[];let e=[];for(let n of t){if(!n.visible)continue;let l="offset"in n?n.offset:void 0,c="radius"in n?n.radius:0,f="spread"in n?n.spread:void 0;e.push({type:n.type,color:"color"in n?{r:n.color.r,g:n.color.g,b:n.color.b,a:n.color.a}:void 0,offset:l?{x:l.x*i,y:l.y*r}:void 0,radius:typeof c=="number"?c*i:0,spread:typeof f=="number"?f*i:void 0,visible:n.visible,blendMode:"blendMode"in n?String(n.blendMode):void 0})}return e}async function Et(t,i,r,e){try{let s=t.getRangeAllFontNames(0,t.characters.length);for(let y of s)await figma.loadFontAsync(y)}catch(s){console.warn(`[SceneWalker] Could not load fonts for text node ${t.id}`,s)}let n=t.characters,l=[],c=t.getStyledTextSegments(["fontName","fontSize","lineHeight","letterSpacing","textDecoration","textCase","fills","openTypeFeatures","paragraphSpacing","paragraphIndent","textStyleId","fillStyleId","boundVariables","hyperlink","listOptions","indentation"]),f=0;typeof t.paragraphSpacing=="number"&&(f=t.paragraphSpacing);let m=new Map;async function g(s,y){if(!s)return;let A=`${y}:${s}`;if(m.has(A))return m.get(A);let p;try{y==="variable"?p=(await figma.variables.getVariableByIdAsync(s))?.name:p=(await figma.getStyleByIdAsync(s))?.name}catch(N){console.warn(`[SceneWalker] Failed to resolve ${y}`,s,N)}return m.set(A,p),p}for(let s of c){let y=`${s.fontName.family}-${s.fontName.style}`;i.has(y)||i.set(y,{family:s.fontName.family,style:s.fontName.style,resolved:!1});let A={r:0,g:0,b:0,a:1},p;if(Array.isArray(s.fills)&&s.fills.length>0){let M=s.fills.find(a=>a.type==="SOLID"&&a.visible!==!1);if(M&&M.color){A={r:M.color.r,g:M.color.g,b:M.color.b,a:M.opacity??1};let a=M.boundVariables?.color?.id;if(p=await g(a,"variable"),!p){let u=s.fillStyleId;typeof u=="string"&&u&&(p=await g(u,"style"))}}}let N=s.textStyleId,F=typeof N=="string"&&N?await g(N,"style"):void 0,R=typeof s.paragraphSpacing=="number"?s.paragraphSpacing:0;R>f&&(f=R),l.push({start:s.start,end:s.end,fontFamily:s.fontName.family,fontStyle:s.fontName.style,fontSize:s.fontSize*r,lineHeight:{value:typeof s.lineHeight=="object"&&"value"in s.lineHeight?s.lineHeight.unit==="PERCENT"?s.lineHeight.value:s.lineHeight.value*e:0,unit:typeof s.lineHeight=="object"&&"unit"in s.lineHeight?String(s.lineHeight.unit):"AUTO"},letterSpacing:{value:typeof s.letterSpacing=="object"&&"value"in s.letterSpacing?s.letterSpacing.unit==="PERCENT"?s.letterSpacing.value:s.letterSpacing.value*r:0,unit:typeof s.letterSpacing=="object"&&"unit"in s.letterSpacing?String(s.letterSpacing.unit):"PIXELS"},textDecoration:String(s.textDecoration),textCase:String(s.textCase),color:A,hyperlink:s.hyperlink?.type==="URL"?String(s.hyperlink.value):void 0,colorStyleName:p,textStyleName:F,opentype:s.openTypeFeatures||{},paragraphSpacing:R*e,listType:s.listOptions&&s.listOptions.type?String(s.listOptions.type):"NONE",indentation:typeof s.indentation=="number"?s.indentation:0})}let h=[],E=[];if(typeof t.getRangeBoundingBoxes=="function"){let s=-1;for(let y=0;y<n.length;y++){let A=n[y];if(A===`
`||A==="\r"||A==="\u2028"||A==="\u2029"){s=-1;continue}try{let p=t.getRangeBoundingBoxes(y,y+1);if(p&&p.length>0){let N=p[0].y+p[0].height/2;s!==-1&&N-s>5&&(h.push(y),E.push(N-s)),s=N}}catch{}}}let b=0;if(E.length>0){let s=E.slice().sort((y,A)=>y-A);b=s[Math.floor(s.length/2)]*e}else(t.textAutoResize==="HEIGHT"||t.textAutoResize==="WIDTH_AND_HEIGHT")&&l.length>0&&n.indexOf(`
`)<0&&n.indexOf("\r")<0&&t.height*e<Math.max(...l.map(s=>s.fontSize||0))*1.9&&(b=t.height*e);let H="leadingTrim"in t&&typeof t.leadingTrim=="string"?t.leadingTrim:"NONE",o,d="not tried";try{let s=t.absoluteTransform,y=Math.abs(s[0][0]-1)<.001&&Math.abs(s[1][1]-1)<.001&&Math.abs(s[0][1])<.001&&Math.abs(s[1][0])<.001,A=t.absoluteRenderBounds,p=t.absoluteBoundingBox;if(d=y?A?p?"exporting":"no bounding box":"no render bounds":"transform not plain",y&&A&&p){let N=await t.exportAsync({format:"SVG",svgOutlineText:!1,svgIdAttribute:!0,svgSimplifyStroke:!1}),F="";for(let u=0;u<N.length;u+=8192)F+=String.fromCharCode.apply(null,Array.prototype.slice.call(N,u,u+8192));let R=[],M=/<(?:tspan|text)\b[^>]*\by=["']([^"']+)["']/g,a;for(;(a=M.exec(F))!==null;){let u=parseFloat(a[1]);isFinite(u)&&!R.some(v=>Math.abs(v-u)<.25)&&R.push(u)}R.sort((u,v)=>u-v),R.length>0&&(o=R.map(u=>(A.y-p.y+u)*e)),d=R.length>0?"ok "+R.length:"svg had no tspans ("+F.slice(0,160).replace(/\s+/g," ")+")"}}catch(s){d="error: "+String(s?.message||s)}return{characters:t.characters,leadingTrim:H,segments:l,alignH:String(t.textAlignHorizontal),alignV:String(t.textAlignVertical),autoResize:String(t.textAutoResize),paragraphSpacing:f*e,paragraphIndent:typeof t.paragraphIndent=="number"?t.paragraphIndent*r:0,wrapIndices:h,autoLineHeightPt:b,boxHeightPt:t.height*e,lineBaselines:o,lineBaselineNote:d,listSpacing:typeof t.listSpacing=="number"?t.listSpacing*e:0}}function wt(t){return t.type==="FRAME"&&(t.name==="Row"||t.name.startsWith("Spread")||t.name.startsWith("Page "))}function Ft(t){return Array.isArray(t.fills)?t.fills.filter(i=>i.visible!==!1):[]}function yt(t){let i=t.parent;if(!i||!wt(i)||Ft(t).length>0)return null;let r=(Array.isArray(i.fills)?i.fills:[]).find(e=>e.visible!==!1);return!r||r.type!=="SOLID"?null:{type:"rect",id:`paper-${t.id}`,name:"Spread paper",isSpreadPaper:!0,bounds:{x:0,y:0,w:t.width,h:t.height},rotation:0,opacity:1,blendMode:"NORMAL",fills:[{type:"SOLID",color:{r:r.color.r,g:r.color.g,b:r.color.b,a:1},opacity:1}],strokes:[],effects:[],clipContent:!1}}var It=/\{\{(page_num|total_pages)\}\}/;function vt(t,i,r){if(!t||typeof t.characters!="string"||!t.characters.includes("{{"))return;let e=Array.isArray(t.segments)?t.segments:[],n=0;for(;n++<50;){let l=It.exec(t.characters);if(!l)break;let c=l.index,f=l.index+l[0].length,m=l[1]==="page_num"?String(i):String(r),g=e.find(E=>typeof E.start=="number"&&typeof E.end=="number"&&E.start<=c&&E.end>=f);if(!g)break;t.characters=t.characters.slice(0,c)+m+t.characters.slice(f);let h=m.length-(f-c);g.end+=h;for(let E of e)E!==g&&E.start>=f&&(E.start+=h,E.end+=h)}}function et(t,i,r){for(let e of t)e.type==="text"&&e.textData&&vt(e.textData,i,r),Array.isArray(e.children)&&e.children.length>0&&et(e.children,i,r)}async function ht(t,i,r,e,n,l){let c=new Map,f=[],m=r.exportType==="pdf"?"pdf":"idml",g=t.length;for(let o=0;o<g;o++){let d=t[o];e&&e(`Processing page ${o+1} of ${g}: "${d.name}"`,Math.round((o+1)/g*80));let S={x:d.absoluteTransform[0][2],y:d.absoluteTransform[1][2]},s=[],y=yt(d);y&&s.push(y);let A=await V(d,S,c,m);A&&s.push(A);let p="single";if(i.layoutMode==="facing"){let R=l?l.indices[o]:o;R===0?p="cover":p=R%2===1?"left":"right"}let N=d.width,F=d.height;if(i&&i.presetName&&i.presetName!=="auto"&&i.pageWidth>0&&i.pageHeight>0){let R=2.834645669291339,M=i.pageWidth*R,a=i.pageHeight*R,u=d.width>d.height,v=M>a;if(u!==v){let W=M;M=a,a=W}let T=2;Math.abs(d.width-M)<=T&&Math.abs(d.height-a)<=T&&(N=M,F=a)}f.push({id:d.id,figmaNodeId:d.id,name:d.name||`Page ${o+1}`,order:(l?l.indices[o]:o)+1,spreadSide:p,widthPt:N,heightPt:F,elements:s})}let h=l?l.total:f.length;for(let o of f)et(o.elements,o.order,h);let E=[];if(n){let o={x:n.absoluteTransform[0][2],y:n.absoluteTransform[1][2]},d=await V(n,o,c,m);if(d){let S=n.id;E.push({id:S,name:n.name,elements:[d]});for(let s of f)s.masterPageId=S}}e&&e("Finalizing document structure...",95);let b=Array.from(c.values());return{version:"1.0.0",exportSettings:r,documentSetup:i,pages:f,masterPages:E,brandColorMap:[],fontManifest:b}}globalThis.FPEngine={buildIDMFromFrames:ht,importFullRes:ot,readFullRes:U,getPreviewSize:Q};})();

/* FP-ENGINE:END */

// "Editable effects" switched off (Affinity): a shadowed shape or card stays editable and its shadow becomes a
// picture rendered by Figma -- a drop shadow behind it, an inner shadow over its background. Nothing is
// flattened together with its children. Text and group shadows stay live.
globalThis.fpCanSplitShadow = function (node) {
  if (["RECTANGLE", "ELLIPSE", "FRAME", "COMPONENT", "INSTANCE"].indexOf(node.type) === -1) return false;
  if (!(node.opacity >= 1) || (node.blendMode !== "NORMAL" && node.blendMode !== "PASS_THROUGH")) return false;
  var t = node.absoluteTransform;
  if (!(Math.abs(t[0][1]) < 0.0001 && Math.abs(t[1][0]) < 0.0001 && t[0][0] > 0 && t[1][1] > 0)) return false;
  if (node.type === "RECTANGLE" && typeof node.strokeWeight === "symbol") return false;
  // The shadow picture sits behind the shape, so the shape has to hide it.
  return Array.isArray(node.fills) && node.fills.some(function (f) {
    if (f.visible === false || (f.opacity !== undefined && f.opacity < 1)) return false;
    if (f.blendMode && f.blendMode !== "NORMAL") return false;
    if (f.type === "SOLID" || f.type === "IMAGE") return true;
    return !!f.gradientStops && f.gradientStops.every(function (s) { return s.color.a >= 1; });
  });
};

// The walker reads gradient direction from a property the plugin API does not have, so every gradient came
// out left to right. It is worked out here from gradientTransform (layer fractions -> gradient space).
function fpGradientHandles(paint, w, h) {
  var m = paint.gradientTransform, a = m[0][0], b = m[0][1], c = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2];
  if (paint.type === "GRADIENT_LINEAR") {
    // Colour changes along (a/w, b/h) in points, which on a non-square layer is not the handle line.
    var gx = a / w, gy = b / h, len2 = gx * gx + gy * gy;
    if (!len2) return null;
    var mid = a / 2 + b / 2 + c;
    var sx = w / 2 - gx * mid / len2, sy = h / 2 - gy * mid / len2;
    return { startX: sx / w, startY: sy / h, endX: (sx + gx / len2) / w, endY: (sy + gy / len2) / h };
  }
  var det = a * e - b * d;
  if (!det) return null;
  var at = function (x, y) { return [(e * (x - c) - b * (y - f)) / det, (a * (y - f) - d * (x - c)) / det]; };
  var centre = at(0.5, 0.5), edge = at(1, 0.5), side = at(0.5, 1);
  return { startX: centre[0], startY: centre[1], endX: edge[0], endY: edge[1], widthX: side[0], widthY: side[1] };
}

async function fpFixGradients(elements) {
  for (var i = 0; i < (elements || []).length; i++) {
    var el = elements[i];
    if (el.children) await fpFixGradients(el.children);
    if (el.type !== "rect" && el.type !== "ellipse" && el.type !== "group") continue;
    var fills = (el.fills || []).filter(function (f) { return f.gradient; });
    if (!fills.length) continue;
    var node = await figma.getNodeByIdAsync(el.id);
    if (!node || !Array.isArray(node.fills)) continue;
    // The walker drops fills hidden under an opaque solid, so the ones it kept are the top ones.
    var paints = node.fills.filter(function (p) { return p.visible !== false && p.type.indexOf("GRADIENT") === 0; }).slice(-fills.length);
    for (var k = 0; k < fills.length; k++) {
      var paint = paints[k];
      if (!paint || paint.type !== fills[k].type || (paint.type !== "GRADIENT_LINEAR" && paint.type !== "GRADIENT_RADIAL")) continue;
      var handles = fpGradientHandles(paint, el.bounds.w, el.bounds.h);
      if (handles) Object.assign(fills[k].gradient, handles);
    }
  }
}

// Figma draws no shadow spread on a frame, component or instance with "Clip content" off.
function fpSpreadIgnored(node) {
  return ["FRAME", "COMPONENT", "INSTANCE"].indexOf(node.type) !== -1 && !node.clipsContent;
}

async function fpDropIgnoredSpread(elements) {
  for (var i = 0; i < (elements || []).length; i++) {
    var el = elements[i];
    if (el.children) await fpDropIgnoredSpread(el.children);
    if (!(el.effects || []).some(function (e) { return e.spread; })) continue;
    var node = await figma.getNodeByIdAsync(el.id);
    if (node && fpSpreadIgnored(node)) el.effects.forEach(function (e) { if (e.spread) e.spread = 0; });
  }
}

// The node's box with only the given shadows, as a PNG, plus where it reaches beyond the box.
async function fpRenderShadow(node, effects) {
  var temp;
  if (node.type === "RECTANGLE" || node.type === "ELLIPSE") {
    temp = node.clone();
    figma.currentPage.appendChild(temp);
  } else {
    temp = figma.createRectangle();
  }
  try {
    if (node.type !== "RECTANGLE" && node.type !== "ELLIPSE") {
      temp.resize(node.width, node.height);
      temp.fills = node.fills;
      if (typeof node.strokeWeight === "number") {
        temp.strokes = node.strokes;
        temp.strokeWeight = node.strokeWeight;
        temp.strokeAlign = node.strokeAlign;
      }
      ["topLeftRadius", "topRightRadius", "bottomRightRadius", "bottomLeftRadius", "cornerSmoothing"].forEach(function (k) {
        if (typeof node[k] === "number") temp[k] = node[k];
      });
    }
    temp.visible = true;
    temp.effects = fpSpreadIgnored(node) ? effects.map(function (e) { return Object.assign({}, e, { spread: 0 }); }) : effects;
    var bytes = await temp.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } });
    var box = temp.absoluteBoundingBox, drawn = temp.absoluteRenderBounds;
    return { bytes: bytes, dx: drawn.x - box.x, dy: drawn.y - box.y, w: drawn.width, h: drawn.height };
  } finally {
    temp.remove();
  }
}

async function fpShadowsToImages(elements, depth) {
  for (var i = 0; i < (elements || []).length; i++) {
    var el = elements[i];
    if (el.children) await fpShadowsToImages(el.children, (depth || 0) + 1);
    if (el.type !== "rect" && el.type !== "ellipse") continue;
    if (!(el.effects || []).some(function (e) { return e.visible && (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW"); })) continue;
    var node = await figma.getNodeByIdAsync(el.id);
    if (!node || !fpCanSplitShadow(node)) continue;
    var pictures = {};
    var kinds = ["DROP_SHADOW", "INNER_SHADOW"];
    try {
      for (var k = 0; k < kinds.length; k++) {
        var effects = node.effects.filter(function (e) { return e.visible && e.type === kinds[k]; });
        if (!effects.length) continue;
        var r = await fpRenderShadow(node, effects);
        pictures[kinds[k]] = {
          type: "image", id: el.id + ":" + kinds[k], name: el.name + (k ? " inner shadow" : " shadow"),
          bounds: { x: el.bounds.x + r.dx, y: el.bounds.y + r.dy, w: r.w, h: r.h },
          rotation: 0, opacity: el.opacity, blendMode: "NORMAL", fills: [], strokes: [], effects: [], clipContent: false,
          image: { buffer: r.bytes, format: "png", dpi: 144 }
        };
      }
    } catch (e) {
      console.warn("[Shadows] kept live, could not render " + el.name, e);
      continue;
    }
    el.effects = el.effects.filter(function (e) { return kinds.indexOf(e.type) === -1; });
    var drop = pictures.DROP_SHADOW, inner = pictures.INNER_SHADOW;
    if (!drop && !inner) continue;
    if (inner && el.children && el.children.length) { el.children.unshift(inner); inner = null; }
    var members = [drop, el, inner].filter(Boolean);
    // Grouped, so the shape (with everything in it) and its shadow pictures move together. The page's own
    // frame is left ungrouped: that would put the whole page in one group.
    if (!depth) {
      Array.prototype.splice.apply(elements, [i, 1].concat(members));
      i += members.length - 1;
    } else {
      elements[i] = {
        type: "group", id: el.id + ":withShadow", name: el.name, bounds: el.bounds, rotation: 0, opacity: 1,
        blendMode: "NORMAL", fills: [], strokes: [], effects: [], clipContent: false, children: members
      };
    }
  }
}

// Affinity shadows (measured by importing test files): a shadow stays a live effect only where Affinity can
// draw it like Figma; everything else is rendered by Figma. The engine calls this through a small hook
// (see engine/build-engine.js). fpPrepareShadows in ui.html handles the cases that stay live.
globalThis.fpNeedsRaster = function (node) {
  if (node.type === "TEXT" || !("effects" in node)) return false;
  var shadows = node.effects.filter(function (e) { return e.visible && (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW"); });
  if (!shadows.length) return false;
  if (globalThis.FP_SHADOWS_AS_IMAGES) {
    if (fpCanSplitShadow(node)) return false;   // fpShadowsToImages handles it after the walk
    if (node.type === "RECTANGLE" || node.type === "ELLIPSE") return true;
  }
  // The writer puts no effect on vector shapes, so their shadows would be lost.
  if (["RECTANGLE", "ELLIPSE", "FRAME", "GROUP", "COMPONENT", "INSTANCE"].indexOf(node.type) === -1) return true;
  var drops = shadows.filter(function (e) { return e.type === "DROP_SHADOW"; });
  var spreadOf = function (e) { return fpSpreadIgnored(node) ? 0 : e.spread || 0; };
  // Affinity keeps only the last shadow of a kind, and cannot match a positive spread.
  if (shadows.length - drops.length > 1) return true;
  if (shadows.some(function (e) { return spreadOf(e) > 0; })) return true;
  // Several drop shadows, or a negative spread, are rebuilt as copies placed behind the shape.
  var needsCopies = drops.length > 1 || drops.some(function (e) { return spreadOf(e) < 0; });
  if (node.type === "GROUP") return needsCopies;
  // With nothing filled (an outline only), Figma hides the shadow inside the shape; Affinity does not.
  if ((node.type === "RECTANGLE" || node.type === "ELLIPSE") && Array.isArray(node.fills) &&
      !node.fills.some(function (f) { return f.visible !== false; }) &&
      drops.some(function (e) { return !e.showShadowBehindNode; })) return true;
  // A rotated or flipped shape, or a rectangle with different border weights, is written as a path, which gets
  // no effect.
  var t = node.absoluteTransform;
  var upright = Math.abs(t[0][1]) < 0.0001 && Math.abs(t[1][0]) < 0.0001 && t[0][0] > 0 && t[1][1] > 0;
  if (!upright || (node.type === "RECTANGLE" && typeof node.strokeWeight === "symbol")) return true;
  // The writer drops a fill's own opacity once the shape has an effect, so a see-through fill would turn solid.
  var solid = Array.isArray(node.fills) && node.fills.filter(function (f) { return f.visible !== false && f.type === "SOLID"; })[0];
  if (solid && solid.opacity < 1) return true;
  // An opaque linear gradient on its own counts too: Affinity draws it, and its shadow, like Figma. Radial
  // gradients do not (they come out circular), so a radial card stays a picture.
  var shown = Array.isArray(node.fills) ? node.fills.filter(function (f) { return f.visible !== false; }) : [];
  var opaque = node.opacity >= 1 && (node.blendMode === "NORMAL" || node.blendMode === "PASS_THROUGH") &&
    shown.some(function (f) {
      if ((f.opacity !== undefined && f.opacity < 1) || (f.blendMode && f.blendMode !== "NORMAL")) return false;
      return f.type === "SOLID" || (shown.length === 1 && f.type === "GRADIENT_LINEAR" &&
        f.gradientStops.every(function (s) { return s.color.a >= 1; }));
    });
  var isFrameLike = node.type === "FRAME" || node.type === "COMPONENT" || node.type === "INSTANCE";
  // A frame without a solid background casts its children's shape in Figma, not its own box.
  if (isFrameLike && !opaque) return true;
  if (!needsCopies) return false;
  return !(opaque && (node.type === "RECTANGLE" || node.type === "ELLIPSE" || node.type === "FRAME"));
};

var fpScaleHost = null;
function fpRemoveScaledClones() {
  if (fpScaleHost) { try { fpScaleHost.remove(); } catch (eRm) {} fpScaleHost = null; }
}

var CHUNK = 8192;
// Diagnostic-only, reset per export (see export-selected below): every VECTOR/LINE/STAR/POLYGON
// that fell back to a rasterized PNG in the Affinity/IDML path, and exactly why (vectorPaths.length
// + each subpath's raw data), so a real "why is this a PNG" report can be answered from the
// export's own bundled debug file instead of guessing. Written into the ZIP by ui.html only when
// non-empty.
var rasterFallbackDebug = [];

function bytesToString(bytes) {
  try { return new TextDecoder('utf-8').decode(bytes); } catch(e) {}
  var str = "";
  for (var i = 0; i < bytes.length; i += CHUNK)
    str += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  return str;
}

function toBase64(bytes) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var result = "", len = bytes.length;
  for (var i = 0; i < len; i += 3) {
    var b0=bytes[i], b1=i+1<len?bytes[i+1]:0, b2=i+2<len?bytes[i+2]:0;
    result += chars[b0>>2] + chars[((b0&3)<<4)|(b1>>4)];
    result += i+1<len ? chars[((b1&15)<<2)|(b2>>6)] : "=";
    result += i+2<len ? chars[b2&63] : "=";
  }
  return result;
}

function hasImageFill(node) {
  return "fills" in node && Array.isArray(node.fills) &&
    node.fills.some(function(f) { return f.type === "IMAGE"; });
}

// The Illustrator path rasterizes ANY node with a visible effect (bakes it to a PNG). Live/editable
// effects via PageItem.applyEffect() were prototyped (drop shadow, inner shadow, Gaussian blur) but
// rasterization was deliberately chosen back -- Illustrator's Drop Shadow can't do Figma's spread,
// has no true inner shadow (only a centred Inner Glow), blends multi-shadow glows differently than
// Figma, and its blur/offset don't map 1:1, so a single mix of effects never rendered identically.
// (The calibrated recipes behind the Editable effects toggle now cover drop/inner shadow and layer blur: liveFxSpec below.)
// Baking to Figma's own render is the only deterministic way to match the source exactly. This is
// the same "bake the impossible" policy the Affinity/IDML path uses for effects it can't express.
function hasComplexEffect(node) {
  if (!("effects" in node) || !Array.isArray(node.effects)) return false;
  // BACKGROUND_BLUR (frosted glass) IS baked, but it needs the pixels behind it: see
  // exportNodeWithBackdrop() below -- the raster loop renders the node together with everything
  // painted beneath it (cropped to the node's bounds) so the baked PNG matches Figma exactly.
  return node.effects.some(function(e) { return e && e.visible !== false; });
}

function hasBackgroundBlur(node) {
  if (!("effects" in node) || !Array.isArray(node.effects)) return false;
  return node.effects.some(function(e) { return e && e.visible !== false && e.type === "BACKGROUND_BLUR"; });
}

// Renders `rNode` the way it looks on the page: with everything painted BENEATH it in the frame,
// cropped to rNode's bounds. A background-blur node exported alone has nothing to blur and comes out
// as a flat copy of its fill; the blur only exists relative to the pixels behind it. Method: clone
// the whole page frame into a clipped wrapper frame the size of rNode (offset so rNode's bounds sit at
// 0,0), fade out (opacity 0 -- NOT visible=false, which could reflow auto-layout) every sibling that
// paints ABOVE rNode at each level of the path, then export the wrapper. Returns PNG bytes, or null
// if anything is off (caller falls back to the plain isolated export).
async function exportNodeWithBackdrop(rNode, frameNode, frameAbs, targetScale, tempPage) {
  var abs = rNode.absoluteBoundingBox;
  if (!abs || !frameAbs) return null;
  var path = [];
  var p = rNode;
  while (p && p.id !== frameNode.id) {
    var par = p.parent;
    if (!par || !("children" in par)) return null;
    path.unshift(par.children.indexOf(p));
    p = par;
  }
  if (!p) return null;
  var fc = frameNode.clone();
  var wrapper = figma.createFrame();
  try {
    wrapper.fills = [];
    wrapper.clipsContent = true;
    wrapper.resize(Math.max(1, abs.width), Math.max(1, abs.height));
    if (tempPage) tempPage.appendChild(wrapper);
    wrapper.appendChild(fc);
    fc.x = -(abs.x - frameAbs.x);
    fc.y = -(abs.y - frameAbs.y);
    var cur = fc;
    for (var d = 0; d < path.length; d++) {
      if (!cur || !("children" in cur)) return null;
      var kids = cur.children;
      for (var k = path[d] + 1; k < kids.length; k++) {
        try { kids[k].opacity = 0; } catch (eOp) {}
      }
      cur = kids[path[d]];
    }
    if (!cur) return null;
    try { cur.visible = true; } catch (eVis) {}
    return await wrapper.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: targetScale } });
  } finally {
    try { wrapper.remove(); } catch (eRm) {}
  }
}

// Caps a PNG bake's scale so the bitmap stays renderable. A node with a big blur has render bounds far
// wider than the shape (Layer blur 308 on a 2535x802 group => ~200 megapixels at 300 DPI), and
// exportAsync never returns for that. Placement uses the point size, not the pixel size, so a lower
// scale only reduces resolution (soft blurs lose nothing visible). Normal full-slide images stay untouched.
function capRasterScale(node, scale) {
  var MAX_SIDE = 8192, MAX_PX = 40e6, MAX_PX_BLUR = 12e6;
  var b = node.absoluteRenderBounds || node.absoluteBoundingBox;
  if (!b || !(b.width > 0) || !(b.height > 0)) return scale;
  var maxPx = MAX_PX;
  try {
    if (Array.isArray(node.effects) && node.effects.some(function(e) { return e && e.visible !== false && (e.type === "LAYER_BLUR" || e.type === "BACKGROUND_BLUR") && e.radius >= 40; })) maxPx = MAX_PX_BLUR;
  } catch (eFx) {}
  var s = Math.min(scale, MAX_SIDE / Math.max(b.width, b.height), Math.sqrt(maxPx / (b.width * b.height)));
  return Math.max(s, 0.05);
}

function hasBlendMode(node) {
  if (!("blendMode" in node)) return false;
  return ["NORMAL","PASS_THROUGH"].indexOf(node.blendMode) === -1;
}
// Only IMAGE-filled nodes (photos) and nodes with a real effect are baked to PNG. A blend mode on a
// pure-vector node (e.g. the Color Dodge line group on page 4, the Multiply icon set on page 8) is
// NOT a reason to bake it: Figma's SVG already carries it as `mix-blend-mode`, which Illustrator's
// SVG import turns into a real blend mode on the group (verified: multiply / color_dodge read back
// natively). Baking such a node in isolation threw the blend away -- the dodge lines came out grey
// instead of white and the multiplied icons came out washed out -- and turned editable vectors into PNGs.
// A blend mode on an image-filled node is still baked (the image path handles it).
function shouldRasterize(node) {
  return hasImageFill(node) || (hasComplexEffect(node) && !(LIVE_FX_ON && liveFxSpec(node)));
}

/* ---------------------------------------------------------------------------
   Illustrator: "Editable effects" toggle. Drop shadow, inner shadow and layer blur are
   rebuilt in the JSX as editable Illustrator appearance instead of being baked to PNG. The recipes
   were calibrated against Figma renders (see docs/pipeline_fidelity_reference.md Part 13). Anything
   they cannot reproduce faithfully returns null here and is rasterized exactly as before.
--------------------------------------------------------------------------- */
var LIVE_FX_ON = false;
var LIVE_FX_SEQ = 0;

function subtreeHasImage(node) {
  if (hasImageFill(node)) return true;
  if ("children" in node) for (var i = 0; i < node.children.length; i++) if (subtreeHasImage(node.children[i])) return true;
  return false;
}

// Anything see-through: Figma hides a shadow behind it (showShadowBehindNode=false), Illustrator does not.
// The layer's OWN opacity does not count: it is moved to the wrapper group, so it dims layer and shadow together.
function isTranslucent(node, isRoot) {
  if (node.visible === false) return false;
  if (!isRoot && "opacity" in node && node.opacity < 0.999) return true;
  if ("fills" in node && Array.isArray(node.fills)) {
    for (var f = 0; f < node.fills.length; f++) {
      var p = node.fills[f];
      if (p.visible === false) continue;
      if (p.opacity !== undefined && p.opacity < 0.999) return true;
      if (p.gradientStops && p.gradientStops.some(function(g) { return g.color.a < 0.999; })) return true;
    }
  }
  if ("children" in node) for (var i = 0; i < node.children.length; i++) if (isTranslucent(node.children[i])) return true;
  return false;
}

function liveFxSpec(node) {
  if (!("effects" in node) || !Array.isArray(node.effects) || node.isMask) return null;
  var vis = node.effects.filter(function(e) { return e && e.visible !== false; });
  if (!vis.length) return null;
  var list = [], drops = 0, spread = false, inner = false, knockout = false;
  for (var i = 0; i < vis.length; i++) {
    var e = vis[i];
    if (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW") {
      var isDrop = e.type === "DROP_SHADOW";
      if (isDrop) { drops++; if (e.spread) spread = true; if (e.showShadowBehindNode === false) knockout = true; }
      else inner = true;
      list.push({ t: isDrop ? "drop" : "inner", x: e.offset.x, y: e.offset.y, r: e.radius, s: e.spread || 0,
        c: [Math.round(e.color.r * 255), Math.round(e.color.g * 255), Math.round(e.color.b * 255)],
        a: Math.round(e.color.a * 1000) / 1000, bm: e.blendMode || "NORMAL" });
    } else if (e.type === "LAYER_BLUR" && e.blurType !== "PROGRESSIVE") {
      list.push({ t: "blur", r: e.radius });
    } else {
      return null;   // background blur, noise, texture, glass, shader, progressive blur
    }
  }
  if (hasImageFill(node)) return null;
  if (inner) {
    if ("strokes" in node && node.strokes.some(function(k) { return k.visible !== false; })) return null;
    if (isFrameLike(node)) {
      // Figma paints a filled frame's inner shadow on its background, under the children. The export gives the
      // clone a background rectangle to carry it (moveInnerShadowToBackground). Without an opaque fill the
      // shadow follows the children instead, so that stays an image.
      if (!hasOpaqueFill(node)) return null;
      // Figma draws no spread on a frame that does not clip its content.
      if (!node.clipsContent) list.forEach(function(it) { if (it.t === "inner") it.s = 0; });
    } else {
      // The editable inner shadow needs one plain outline to clip against.
      if (["RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "BOOLEAN_OPERATION"].indexOf(node.type) === -1) return null;
      // Holes or several parts arrive as a compound path, which Illustrator scripting cannot use as a clip (test FX 40).
      var subpaths = 0;
      try { node.fillGeometry.forEach(function(g) { subpaths += (g.data.match(/M/g) || []).length; }); } catch (eSp) { return null; }
      if (subpaths > 1) return null;
    }
  }
  if ((drops > 1 || spread) && subtreeHasImage(node)) return null;   // a recoloured shadow copy cannot recolour a bitmap
  if (knockout && (isTranslucent(node, true) || isHollowShape(node) || hasSeeThroughShadows(node))) return null;
  return list;
}

function isFrameLike(node) {
  return node.type === "FRAME" || node.type === "COMPONENT" || node.type === "INSTANCE";
}

function hasOpaqueFill(node) {
  // One fill only: two arrive as two shapes, and the inner shadow is built on a single shape.
  if (!Array.isArray(node.fills)) return false;
  var on = node.fills.filter(function(p) { return p.visible !== false; });
  if (on.length !== 1) return false;
  var p = on[0];
  if ((p.opacity !== undefined && p.opacity < 0.999) || (p.blendMode && p.blendMode !== "NORMAL")) return false;
  return p.type === "SOLID" || (!!p.gradientStops && p.gradientStops.every(function(g) { return g.color.a >= 0.999; }));
}

// Moves a frame's fill onto a new rectangle at the bottom of the frame (on the disposable clone only), so an
// inner shadow can be built on that shape and the frame's children stay editable.
function moveInnerShadowToBackground(frame) {
  // Without auto layout the added rectangle cannot push the other children around; positions are kept.
  if ("layoutMode" in frame && frame.layoutMode !== "NONE") frame.layoutMode = "NONE";
  var bg = figma.createRectangle();
  frame.insertChild(0, bg);
  bg.name = "background";
  bg.resize(frame.width, frame.height);
  bg.x = 0;
  bg.y = 0;
  ["topLeftRadius", "topRightRadius", "bottomRightRadius", "bottomLeftRadius", "cornerSmoothing"].forEach(function(k) {
    if (k in frame) bg[k] = frame[k];
  });
  bg.fills = frame.fills;
  frame.fills = [];
  return bg;
}

// A shape with no visible fill: Figma still hides the shadow inside its outline (test FX 50), Illustrator cannot.
function isHollowShape(node) {
  if (["RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "BOOLEAN_OPERATION"].indexOf(node.type) === -1) return false;
  return !("fills" in node) || !Array.isArray(node.fills) ? false : !node.fills.some(function(p) { return p.visible !== false; });
}

// A group (or an unfilled container) whose children cast their own shadows: those soft areas hide the outer
// shadow in Figma but not in Illustrator (test FX 32).
function hasSeeThroughShadows(node) {
  if (!("children" in node)) return false;
  if (node.type !== "GROUP" && "fills" in node && Array.isArray(node.fills) &&
      node.fills.some(function(p) { return p.visible !== false && (p.opacity === undefined || p.opacity > 0.999); })) return false;
  var found = false;
  (function walk(n) {
    for (var i = 0; i < n.children.length && !found; i++) {
      var c = n.children[i];
      if (c.visible === false) continue;
      if ("effects" in c && c.effects.some(function(e) { return e.visible !== false && e.type === "DROP_SHADOW"; })) found = true;
      else if ("children" in c) walk(c);
    }
  })(node);
  return found;
}

/* ---------------------------------------------------------------------------
   Figma effects -> Affinity/IDML live layer effects

   Only these two of Figma's eight effect categories have a real IDML
   representation that Affinity's importer turns into a genuine, editable layer
   effect. Verified live, not assumed: a probe package carrying each IDML effect
   type was imported into a running Affinity and read back through its own
   scripting API --
     DropShadowSetting   -> OuterShadowLayerEffect   (editable)
     InnerShadowSetting  -> InnerShadowLayerEffect   (editable)
   while SatinSetting, FeatherSetting, DirectionalFeatherSetting and
   GradientFeatherSetting all imported with ZERO effects attached (silently
   discarded). LAYER_BLUR/BACKGROUND_BLUR/NOISE/TEXTURE/GLASS/SHADER have no
   IDML equivalent at all -- feather is an edge fade, not a content blur, so it
   is the wrong target for a blur even though it is the only "soften" primitive
   IDML offers. Those all rasterize instead (see hasUnmappableEffectWA).

   Before this existed, walkFrameElement never read node.effects AT ALL: a
   shadowed rect/ellipse/text exported completely flat with no shadow and no
   warning, and an effect only survived by accident when its node happened to
   rasterize for some unrelated reason (image fill, mask, unparseable vector).
--------------------------------------------------------------------------- */
var AFFINITY_LIVE_EFFECT_TYPES = ["DROP_SHADOW", "INNER_SHADOW"];

// True when the node carries at least one VISIBLE effect that cannot be represented
// as a live IDML/Affinity effect -- the whole node then gets baked to pixels.
function hasUnmappableEffectWA(node) {
  if (!("effects" in node) || !Array.isArray(node.effects)) return false;
  var slotUsed = {};
  for (var i = 0; i < node.effects.length; i++) {
    var e = node.effects[i];
    if (!e || e.visible === false) continue;
    if (AFFINITY_LIVE_EFFECT_TYPES.indexOf(e.type) === -1) return true;
    // REVERTED (2026-08-28): two further rules briefly lived here and forced a node to rasterize --
    // one for a shadow whose SPREAD is too large for Affinity to reproduce (it has no expansion
    // term, only radius + a non-linear `intensity`), and one for a second shadow of the same kind
    // (IDML has a single DropShadowSetting/InnerShadowSetting slot, so the extra was being dropped
    // silently). Both diagnoses are correct and both fixes worked in isolation.
    //
    // They are reverted because a bisection across real exports of the same deck pinned a serious
    // regression to exactly this pair: band vector paths on one page went 126 (13:33, known good)
    // -> 126 (18:05, still good) -> 91 (18:24, after these two rules) while the image count stayed
    // flat at 35. So 35 decorative pattern paths were being rasterized by these rules, coming back
    // EMPTY, and disappearing from the page -- a visibly broken pattern. Losing real artwork is far
    // worse than an imperfectly-mapped or slightly-doubled shadow, so the shadows keep their
    // (imperfect) live mapping and the artwork stays.
    //
    // Re-enabling either needs the underlying question answered first: why does exportAsync return
    // a fully transparent PNG for these nodes? Until that is known, forcing anything extra down the
    // raster path risks silently deleting content. See CHANGELOG.md for the full bisection.
    slotUsed[e.type] = true;
  }
  return false;
}

// Figma effect -> IDML-ready numbers. scaleX/scaleY already carry both the node's own
// transform scale AND the export's Custom Width page scale, so effects scale with the art.
function extractEffectsWA(node, scaleX, scaleY) {
  if (!("effects" in node) || !Array.isArray(node.effects)) return [];
  var out = [];
  for (var i = 0; i < node.effects.length; i++) {
    var e = node.effects[i];
    if (!e || e.visible === false) continue;
    if (AFFINITY_LIVE_EFFECT_TYPES.indexOf(e.type) === -1) continue;
    var off = e.offset || { x: 0, y: 0 };
    var dx = (off.x || 0) * scaleX;
    var dy = (off.y || 0) * scaleY;
    var radiusPt = (typeof e.radius === "number" ? e.radius : 0) * scaleX;
    if (radiusPt < 0) radiusPt = 0;
    var spreadPt = (typeof e.spread === "number" ? e.spread : 0) * scaleX;
    // Figma EXPANDS the shadow shape by `spread` and only then blurs it by `radius`, so the shadow
    // reaches (spread + radius) beyond the edge with a solid core `spread` wide. IDML has no
    // expansion parameter, but its two knobs decompose onto exactly that: Size is the total reach,
    // and Spread is the percentage of that reach which stays solid. So:
    //     Size   = radius + spread
    //     Spread = spread / (radius + spread)
    // CORRECTED: this used to be spread/radius*100, which is not a percentage of anything real --
    // on a live export (Figma blur 34.9 / spread 79) it computed 226%, clamped to 100, and produced
    // a shadow that was simultaneously too small (Size left at 34.9 instead of 113.9) and hard-edged
    // (fully solid). Confirmed by reading the imported node back: intensity came in at exactly 1.
    // A negative spread (Figma allows contraction) has no IDML equivalent -- it just shrinks Size
    // and contributes no solid fraction, which is the closest available behaviour.
    var sizePt = radiusPt + spreadPt;
    if (sizePt < 0) sizePt = 0;
    // InDesign's Angle is the direction the LIGHT comes FROM -- the opposite of the shadow's own
    // direction -- measured in standard math orientation, while Figma's y axis points down. Derived
    // (not guessed) from a live sweep of 0/45/90/180/270 through a real Affinity import; Affinity
    // then stores it internally as (180 - Angle) mod 360 and applies that conversion itself on
    // import, so it must NOT be pre-applied here.
    var angleDeg = ((Math.atan2(dy, -dx) * 180 / Math.PI) + 360) % 360;
    var c = e.color || { r: 0, g: 0, b: 0, a: 1 };
    var alpha = (c.a == null) ? 1 : c.a;
    out.push({
      kind: e.type,
      colorRgb: { r: c.r || 0, g: c.g || 0, b: c.b || 0 },
      opacityPct: Math.max(0, Math.min(100, Math.round(alpha * 100))),
      sizePt: sizePt,
      distancePt: Math.sqrt(dx * dx + dy * dy),
      angleDeg: angleDeg,
      // Solid fraction of the total reach -- see the sizePt derivation above for why this is
      // spread/(radius+spread) and not spread/radius.
      spreadPct: (spreadPt > 0 && sizePt > 0) ? Math.max(0, Math.min(100, Math.round(spreadPt / sizePt * 100))) : 0,
      blendMode: e.blendMode || "NORMAL"
    });
  }
  return out;
}

// Physical output width, in points, that a frame is scaled to.
// Shared by the export path and the DPI scan so the two can never disagree
// about how big an image actually prints.
function computeTargetWidthPoints(msg, nodes) {
  var targetWidthPoints = 11 * 72;
  if (msg.scaleMode === "fixed") {
    var widthVal = parseFloat(msg.widthVal) || 11;
    if (msg.widthUnit === "inch") targetWidthPoints = widthVal * 72;
    else if (msg.widthUnit === "cm") targetWidthPoints = widthVal * 28.34645;
    else if (msg.widthUnit === "mm") targetWidthPoints = widthVal * 2.83464;
    else if (msg.widthUnit === "scale") {
      // "Multiplier" mode: the multiplier is applied to the first node's width
      // to establish the baseline the whole grid is measured against.
      targetWidthPoints = (nodes[0] ? nodes[0].width : 1) * widthVal;
    }
  }
  return targetWidthPoints;
}

// Figma px -> points scale factor for one frame.
function computeFrameScale(node, msg, targetWidthPoints) {
  return (msg.scaleMode === "fixed") ? (targetWidthPoints / Math.round(node.width)) : 1.0;
}

/* ---------------------------------------------------------------------------
   Image DPI preflight

   The export renders every raster through exportAsync at imageDpi/72, so the
   PNG in the ZIP is always exactly the requested DPI -- even when the source
   bitmap had a fraction of that many pixels. Figma upsamples silently and
   nothing downstream can tell. These helpers read the source's TRUE size and
   work out what resolution the placement actually resolves to.
--------------------------------------------------------------------------- */

var SCAN_MAX_PLACEMENTS = 400;
var SCAN_MAX_DEPTH = 60;
var SCAN_MAX_THUMBS = 150;

// Source pixels consumed per Figma px, for one IMAGE fill on one node.
// This is the single quantity every DPI figure derives from.
function srcPxPerFigmaPx(fill, srcW, srcH, nodeW, nodeH) {
  if (!srcW || !srcH || !nodeW || !nodeH) return null;
  var mode = fill.scaleMode || "FILL";
  if (mode === "FIT") return Math.max(srcW / nodeW, srcH / nodeH);   // contain
  if (mode === "TILE") {
    var sf = fill.scalingFactor || 1;
    return sf > 0 ? (1 / sf) : null;
  }
  if (mode === "CROP") {
    var m = fill.imageTransform;
    if (m && m[0]) {
      // m[0][0] is the visible slice of the source as a fraction of its width.
      var frac = Math.abs(m[0][0]);
      if (frac > 0) return (srcW * frac) / nodeW;
    }
  }
  return Math.min(srcW / nodeW, srcH / nodeH);                        // FILL / cover
}

// True when the fill's geometry makes the figure above an estimate rather than
// exact -- rotated/sheared crops and tiles can't be reduced to one axis.
function isApproxFill(fill) {
  if (!fill) return false;
  if (fill.scaleMode === "TILE") return true;
  var m = fill.imageTransform;
  if (fill.scaleMode === "CROP" && m && m[0] && m[1]) {
    if (Math.abs(m[0][1]) > 0.0001 || Math.abs(m[1][0]) > 0.0001) return true;
  }
  return false;
}

// Read-only walk collecting every placed IMAGE fill.
//
// Deliberately NOT prepareNamesSync: that one clones and renames nodes, and it
// stops descending at the first rasterizable ancestor, so an image inside a
// blend-mode group is never seen. It also fires on drop shadows and blend modes
// with no bitmap involved at all -- those must not get a DPI verdict.
function collectImagePlacements(node, frameNode, config, out, depth) {
  if (out.length >= SCAN_MAX_PLACEMENTS) return;
  if (depth > SCAN_MAX_DEPTH) return;
  if (config.stripHidden && node.visible === false) return;
  try {
    // fills can be figma.mixed, hence the Array check (same guard as hasImageFill).
    if ("fills" in node && Array.isArray(node.fills)) {
      var box = node.absoluteBoundingBox;
      // Local dims drive fill scaling; bbox is the axis-aligned fallback.
      var nodeW = (typeof node.width === "number" && node.width > 0) ? node.width : (box ? box.width : 0);
      var nodeH = (typeof node.height === "number" && node.height > 0) ? node.height : (box ? box.height : 0);
      if (nodeW > 0 && nodeH > 0) {
        for (var i = 0; i < node.fills.length; i++) {
          var f = node.fills[i];
          if (!f || f.type !== "IMAGE" || f.visible === false || !f.imageHash) continue;
          out.push({
            node: node,
            fill: f,
            frameName: frameNode.name,
            nodeW: nodeW,
            nodeH: nodeH
          });
          if (out.length >= SCAN_MAX_PLACEMENTS) return;
        }
      }
    }
  } catch (e) {}
  try {
    if ("children" in node) {
      for (var c = 0; c < node.children.length; c++) {
        collectImagePlacements(node.children[c], frameNode, config, out, depth + 1);
        if (out.length >= SCAN_MAX_PLACEMENTS) return;
      }
    }
  } catch (e) {}
}

async function runDpiScan(msg) {
  var targetDpi = parseInt(msg.targetDpi) || 300;
  var warnFloor = targetDpi * 0.85;

  var nodes = figma.currentPage.selection.filter(function(n) {
    return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
  });
  var validNodes = [];
  for (var i = 0; i < nodes.length; i++) {
    if (nodes[i].absoluteBoundingBox) validNodes.push(nodes[i]);
  }
  nodes = validNodes;
  if (nodes.length === 0) {
    figma.ui.postMessage({type:"scan-error", message:"Select at least one Frame, Group, Component, or Instance."});
    return;
  }

  // Same sort the export uses, so "Multiplier" mode resolves nodes[0] identically.
  nodes.sort(function(a, b) {
    var aBox = a.absoluteBoundingBox, bBox = b.absoluteBoundingBox;
    if (Math.abs(aBox.y - bBox.y) < 10) return aBox.x - bBox.x;
    return aBox.y - bBox.y;
  });

  var targetWidthPoints = computeTargetWidthPoints(msg, nodes);
  var config = { stripHidden: msg.stripHidden !== false };

  var placements = [];
  var truncated = false;
  for (var f = 0; f < nodes.length && !truncated; f++) {
    var frameScale = computeFrameScale(nodes[f], msg, targetWidthPoints);
    var found = [];
    collectImagePlacements(nodes[f], nodes[f], config, found, 0);
    for (var p = 0; p < found.length; p++) {
      found[p].frameScale = frameScale;
      placements.push(found[p]);
      if (placements.length >= SCAN_MAX_PLACEMENTS) { truncated = true; break; }
    }
  }

  if (placements.length === 0) {
    figma.ui.postMessage({type:"scan-result", targetDpi:targetDpi, items:[], truncated:false, frameCount:nodes.length});
    return;
  }

  var sizeCache = {};    // imageHash -> {width,height} | null
  var thumbCache = {};   // imageHash -> base64 | null
  var thumbCount = 0;
  var items = [];

  for (var k = 0; k < placements.length; k++) {
    var pl = placements[k];
    var hash = pl.fill.imageHash;

    // One source-size lookup per unique image, however many times it's placed.
    var size = sizeCache[hash];
    if (size === undefined) {
      size = null;
      try {
        var img = figma.getImageByHash(hash);
        if (img) size = await img.getSizeAsync();
      } catch (e) { size = null; }
      sizeCache[hash] = size;
    }

    var srcW = size ? size.width : 0;
    var srcH = size ? size.height : 0;
    // A full-resolution original linked via "Replace with higher-res..." is what the Affinity export
    // actually uses, so judge the layer by its pixels, not by the ~4096px copy Figma holds.
    var fullLinked = false;
    try {
      var rawLink = pl.node.getPluginData("fpFullRes");
      if (rawLink) {
        var fl = JSON.parse(rawLink);
        if (size && fl && fl.fullWidth > 0 && fl.fullHeight > 0) { srcW = fl.fullWidth; srcH = fl.fullHeight; fullLinked = true; }
      }
    } catch (eLink) {}
    var ratio = size ? srcPxPerFigmaPx(pl.fill, srcW, srcH, pl.nodeW, pl.nodeH) : null;

    var placedInW = (pl.nodeW * pl.frameScale) / 72;
    var placedInH = (pl.nodeH * pl.frameScale) / 72;

    var effDpi = null, verdict = "unknown";
    var neededSrcW = 0, neededSrcH = 0, maxInW = 0, maxInH = 0;
    if (ratio && ratio > 0 && pl.frameScale > 0) {
      effDpi = ratio * 72 / pl.frameScale;
      verdict = (effDpi >= targetDpi) ? "pass" : (effDpi >= warnFloor ? "warn" : "fail");
      var deficit = targetDpi / effDpi;
      neededSrcW = Math.ceil(srcW * deficit);
      neededSrcH = Math.ceil(srcH * deficit);
      maxInW = (ratio * pl.nodeW) / targetDpi;
      maxInH = (ratio * pl.nodeH) / targetDpi;
    }

    // Thumbnail cached per unique image: a deck reusing one photo 40 times
    // pays for a single export, not forty.
    var thumb = thumbCache[hash];
    if (thumb === undefined) {
      thumb = null;
      if (thumbCount < SCAN_MAX_THUMBS) {
        try {
          var tb = await pl.node.exportAsync({format:"PNG", constraint:{type:"WIDTH", value:72}});
          thumb = toBase64(tb);
          thumbCount++;
        } catch (e) { thumb = null; }
        await new Promise(function(r){ setTimeout(r, 20); });
      }
      thumbCache[hash] = thumb;
    }

    items.push({
      nodeId: pl.node.id,
      nodeName: pl.node.name || "(unnamed)",
      frameName: pl.frameName,
      srcW: srcW, srcH: srcH, fullLinked: fullLinked,
      placedInW: placedInW, placedInH: placedInH,
      effDpi: effDpi,
      verdict: verdict,
      fillScaleMode: pl.fill.scaleMode || "FILL",
      approx: isApproxFill(pl.fill),
      neededSrcW: neededSrcW, neededSrcH: neededSrcH,
      maxInW: maxInW, maxInH: maxInH,
      thumbB64: thumb
    });

    if (k % 5 === 0 || k === placements.length - 1) {
      figma.ui.postMessage({type:"scan-progress", done:k + 1, total:placements.length});
    }
  }

  // Worst first. Unknowns sink to the bottom -- they need a look, but they
  // aren't a verdict and shouldn't crowd out real failures.
  items.sort(function(a, b) {
    if (a.effDpi === null && b.effDpi === null) return 0;
    if (a.effDpi === null) return 1;
    if (b.effDpi === null) return -1;
    return a.effDpi - b.effDpi;
  });

  figma.ui.postMessage({
    type: "scan-result",
    targetDpi: targetDpi,
    items: items,
    truncated: truncated,
    frameCount: nodes.length
  });
}

// Lightweight version of the scan above, run automatically on EVERY export (both Illustrator and
// Affinity targets -- this is about the SOURCE image vs the requested DPI, before either renderer
// ever touches it, so one check covers both). No thumbnails, no per-item detail, no UI progress --
// just enough to tell the export-complete toast whether any placed image was too low-res for the
// chosen DPI, since both export paths now upscale rather than refuse (Illustrator's exportAsync
// always has; the Affinity/IDML path was changed to match -- see ui.html's computeImageTargetPx).
// Reuses the exact same collectImagePlacements/srcPxPerFigmaPx math as the opt-in scan so the two
// can never disagree.
async function computeExportImageDpiSummary(nodes, msg, targetWidthPoints) {
  var targetDpi = parseInt(msg.imageDpi) || 300;
  var warnFloor = targetDpi * 0.85;
  var config = { stripHidden: msg.stripHidden !== false };
  var sizeCache = {};
  var failCount = 0, warnCount = 0, checked = 0, worstEffDpi = null;
  for (var f = 0; f < nodes.length; f++) {
    var frameScale = computeFrameScale(nodes[f], msg, targetWidthPoints);
    var found = [];
    collectImagePlacements(nodes[f], nodes[f], config, found, 0);
    for (var p = 0; p < found.length; p++) {
      var pl = found[p];
      var hash = pl.fill.imageHash;
      var size = sizeCache[hash];
      if (size === undefined) {
        size = null;
        try { var img = figma.getImageByHash(hash); if (img) size = await img.getSizeAsync(); } catch (e) { size = null; }
        sizeCache[hash] = size;
      }
      if (!size || frameScale <= 0) continue;
      var ratio = srcPxPerFigmaPx(pl.fill, size.width, size.height, pl.nodeW, pl.nodeH);
      if (!ratio || ratio <= 0) continue;
      var effDpi = ratio * 72 / frameScale;
      checked++;
      if (worstEffDpi === null || effDpi < worstEffDpi) worstEffDpi = effDpi;
      if (effDpi < warnFloor) failCount++;
      else if (effDpi < targetDpi) warnCount++;
    }
  }
  return { targetDpi: targetDpi, checked: checked, failCount: failCount, warnCount: warnCount, worstEffDpi: worstEffDpi };
}

// Original collectRasterNodes
function collectRasterNodes(node, config) {
  var results = [];
  if (config && config.stripHidden && node.visible === false) return results;
  if (node.type === "TEXT") return results;
  if (shouldRasterize(node)) { results.push(node); return results; }
  if ("children" in node) {
    for (var i = 0; i < node.children.length; i++) {
      var sub = collectRasterNodes(node.children[i], config);
      for (var j = 0; j < sub.length; j++) results.push(sub[j]);
    }
  }
  return results;
}

function collectTextNodes(node, results, config) {
  if (!results) results = [];
  if (config && config.stripHidden && node.visible === false) return results;
  if (node.type === "TEXT") { results.push(node); return results; }
  if ("children" in node)
    for (var i = 0; i < node.children.length; i++) collectTextNodes(node.children[i], results, config);
  return results;
}

// getStyleById() is Figma's deprecated SYNCHRONOUS style lookup -- confirmed via a real export
// (Test_Export/4) to silently fail (return null, no throw) for at least one Team Library style
// while resolving file-local ones fine. getStyleByIdAsync() is the documented async replacement
// and is what actually round-trips to fetch remote/library style data when needed. Cached by id
// for the same reason variable lookups are: the same style is normally reused across a whole deck.
var STYLE_NAME_CACHE = {};
async function getStyleName(id) {
  if (!id) return "";
  if (STYLE_NAME_CACHE.hasOwnProperty(id)) return STYLE_NAME_CACHE[id];
  var name = "";
  try {
    var s = (figma.getStyleByIdAsync) ? await figma.getStyleByIdAsync(id) : figma.getStyleById(id);
    if (s) name = s.name.replace(/[^a-zA-Z0-9_-]/g,"_");
  } catch(e) {}
  // Fall back to the sync API if the async one exists but came back empty -- belt-and-suspenders,
  // costs nothing extra since it only runs on an already-failed lookup.
  if (!name) {
    try {
      var s2 = figma.getStyleById(id);
      if (s2) name = s2.name.replace(/[^a-zA-Z0-9_-]/g,"_");
    } catch(e2) {}
  }
  STYLE_NAME_CACHE[id] = name;
  return name;
}

// Figma color VARIABLES (design tokens bound directly to a fill/stroke, as opposed to a local
// paint STYLE) are a separate API -- a bound variable never sets fillStyleId/strokeStyleId, it
// lives on the individual Paint object as paint.boundVariables.color. Cached by id since the same
// token is normally reused across a whole deck and getVariableByIdAsync is an async round-trip.
var VARIABLE_NAME_CACHE = {};
async function getVariableName(id) {
  if (!id) return "";
  if (VARIABLE_NAME_CACHE.hasOwnProperty(id)) return VARIABLE_NAME_CACHE[id];
  var name = "";
  try {
    var v = await figma.variables.getVariableByIdAsync(id);
    if (v) name = v.name.replace(/[^a-zA-Z0-9_-]/g,"_");
  } catch(e) {}
  VARIABLE_NAME_CACHE[id] = name;
  return name;
}
// Only the first paint (index 0) is checked -- consistent with getStyleName()/fillStyleId, which
// likewise only names the node from ONE style. A node with multiple fills where a non-first one
// carries the variable isn't covered; that's the same limitation the existing style path already has.
async function getBoundColorVariableName(node, prop) {
  try {
    var arr = node[prop];
    if (!Array.isArray(arr) || !arr[0]) return "";
    var bv = arr[0].boundVariables && arr[0].boundVariables.color;
    if (!bv || !bv.id) return "";
    return await getVariableName(bv.id);
  } catch(e) { return ""; }
}
function hasBoundColorVariable(node, prop) {
  try {
    var arr = node[prop];
    return !!(Array.isArray(arr) && arr[0] && arr[0].boundVariables && arr[0].boundVariables.color && arr[0].boundVariables.color.id);
  } catch(e) { return false; }
}

function escapeRegex(s) { return s.replace(/[.*+?^${}()|\[\]\\-]/g, "\\$&"); }

function findClosingG(str, startIdx) {
  var depth = 0, i = startIdx;
  while (i < str.length) {
    if (str[i] === "<") {
      if (str[i+1]==="g" && (str[i+2]===" "||str[i+2]==="\n"||str[i+2]===">")) { depth++; i+=2; }
      else if (str[i+1]==="/"&&str[i+2]==="g"&&str[i+3]===">") {
        depth--; if (depth===0) return i+4; i+=4;
      } else i++;
    } else i++;
  }
  return -1;
}

async function applyAllTags(svgString, frameNode) {
  var tagMap = {};

  function addTag(nodeName, tagStr) {
    if (!tagMap[nodeName]) tagMap[nodeName] = "";
    if (tagMap[nodeName].indexOf(tagStr) === -1) tagMap[nodeName] += tagStr;
  }

  // 1. Text Alignment
  var textNodes = frameNode.findAll ? frameNode.findAll(function(n){return n.type==="TEXT";}) : [];
  for (var i = 0; i < textNodes.length; i++) {
    var tn = textNodes[i], align = "LEFT";
    try { if (tn.textAlignHorizontal) align = tn.textAlignHorizontal; } catch(e) {}
    if (align !== "LEFT") {
      var namesToTry = [tn.name], p = tn.parent, d = 0;
      while (p && d < 5) {
        if (p.type==="FRAME"||p.type==="PAGE"||p.type==="DOCUMENT") break;
        namesToTry.push(p.name); p = p.parent; d++;
      }
      for (var j = 0; j < namesToTry.length; j++) addTag(namesToTry[j], "__ALIGN_" + align);
    }
  }

  // 2. Style Metadata (local paint/text Styles) + color Variables (design tokens)
  // A node can carry either a Style (fillStyleId) or a Variable bound directly to the paint
  // (fills[0].boundVariables.color) -- never reliably both at once for the same swap, so the
  // Style name wins when present and the Variable is only consulted as a fallback.
  function isStyledOrVarBound(n) {
    return !!(n.fillStyleId || n.strokeStyleId || (n.type === "TEXT" && n.textStyleId) ||
      hasBoundColorVariable(n, "fills") || hasBoundColorVariable(n, "strokes"));
  }
  var styledNodes = frameNode.findAll ? frameNode.findAll(isStyledOrVarBound) : [];
  // findAll() only walks DESCENDANTS, never the node it's called on -- so a Variable/Style bound
  // to the FRAME's own background fill was never being checked at all. Confirmed via a real
  // export: Figma renders a frame's own background fill as a bare, unnamed top-level <rect>;
  // without the frame itself in this list there is nothing to even attempt tagging it with.
  if (frameNode && isStyledOrVarBound(frameNode)) styledNodes.unshift(frameNode);
  // Build the SVG id= that a styled node's exported element actually carries. The SVG is exported
  // from the CLONE, where prepareNamesSync renamed every TEXT node to "TID_<id>__<base>" (see
  // prepareNamesSync) while shapes keep their original name and rasterized nodes become RID_<n>.
  // applyAllTags is handed the ORIGINAL node tree, so sn.name for a text node ("Website") is NOT the
  // id in the SVG ("TID_982_4655__Website") -- tagging by sn.name built a needle that never matched,
  // so text (and therefore outlined text glyphs, which are text-flattened to vectors) never received
  // its __SWATCH_/__STYLE_/__STROKE_ tag and fell back to an unnamed value swatch. Map only the TEXT
  // case here (the exact same formula prepareNamesSync uses); shapes are unchanged and rasterized
  // nodes are handled separately by spliceLinkedImage (their unused tag would corrupt the image link).
  function svgIdForNode(sn) {
    if (sn.type === "TEXT") {
      return "TID_" + sn.id.replace(/:/g, "_") + "__" + sn.name.replace(/[^a-zA-Z0-9_$]/g, "_");
    }
    return sn.name;
  }
  for (var k = 0; k < styledNodes.length; k++) {
    var sn = styledNodes[k];
    var svgId = svgIdForNode(sn);
    var fillName = await getStyleName(sn.fillStyleId);
    if (!fillName) fillName = await getBoundColorVariableName(sn, "fills");
    if (fillName) addTag(svgId, "__SWATCH_" + fillName);
    var strokeName = await getStyleName(sn.strokeStyleId);
    if (!strokeName) strokeName = await getBoundColorVariableName(sn, "strokes");
    if (strokeName) addTag(svgId, "__STROKE_" + strokeName);
    if (sn.type === "TEXT") {
      var styleName = await getStyleName(sn.textStyleId);
      if (styleName) addTag(svgId, "__STYLE_" + styleName);
    }
  }

  // 3. Apply Tags to SVG
  for (var svgId in tagMap) {
    var tag = tagMap[svgId];
    var needle = 'id="' + svgId + '"', rep = 'id="' + svgId + tag + '"';
    while (svgString.indexOf(needle) !== -1) svgString = svgString.replace(needle, rep);
    
    // Catch Figma's automatic increments like "LayerName_2"
    for (var s = 2; s <= 10; s++) {
      var n2 = 'id="' + svgId + '_' + s + '"', r2 = 'id="' + svgId + '_' + s + tag + '"';
      while (svgString.indexOf(n2) !== -1) svgString = svgString.replace(n2, r2);
    }
  }

  // 4. Symbols logic
  var symbolNodes = frameNode.findAll ? frameNode.findAll(function(n) {
    return n.type === "COMPONENT" || n.type === "INSTANCE";
  }) : [];
  if (frameNode.type === "COMPONENT" || frameNode.type === "INSTANCE") symbolNodes.push(frameNode);
  for (var s = 0; s < symbolNodes.length; s++) {
    var sname = symbolNodes[s].name.replace(/[^a-zA-Z0-9_-]/g,"_");
    svgString = svgString.replace(new RegExp('id="(' + escapeRegex(sname) + '(?:__[A-Za-z0-9_]+)?)"'), 'id="$1__SYMBOL__"');
  }

  return svgString;
}

// We no longer attempt to hack the SVG text nodes with fragile regex.
// Figma's SVG exporter natively outputs text beautifully with proper inline styles.
// We allow Illustrator to import it natively, and then use ExtendScript to reconstruct 
// Area Text perfectly using the exact Figma bounding box data injected below.
// Loads every font actually used across a text node's range (handles mixed-font text, where
// tn.fontName === figma.mixed and a single loadFontAsync wouldn't cover every run) so a
// subsequent write to a text-layout property (e.g. leadingTrim) doesn't throw for lack of a
// loaded font.
async function loadAllFontsForNode(tn) {
  try {
    if (tn.fontName === figma.mixed) {
      var allFonts = tn.getRangeAllFontNames ? tn.getRangeAllFontNames(0, tn.characters.length) : [];
      for (var fi = 0; fi < allFonts.length; fi++) {
        try { await figma.loadFontAsync(allFonts[fi]); } catch(eLoad) {}
      }
    } else if (tn.fontName) {
      await figma.loadFontAsync(tn.fontName);
    }
  } catch(e) {}
}

async function injectTextMetadata(svgString, frameNode, frameAbs, frameIndex) {
  var textNodes = collectTextNodes(frameNode);
  var prefix = (frameIndex !== undefined) ? ('f' + frameIndex + '_') : '';
  
  // Build Metadata for JSX to rebuild Area Boxes perfectly
  var metaList = [];
  for (var i = 0; i < textNodes.length; i++) {
    var tn = textNodes[i], abs = tn.absoluteBoundingBox;
    if (!abs || !frameAbs) continue;

    // ROOT CAUSE (2026-09): absoluteBoundingBox is the node's page-space AABB AFTER rotation is
    // applied -- for a rotated label (e.g. a sideways "STARTERS"/"MAINS" menu-section header) that
    // is the ROTATED footprint (narrow+tall for a 90-degree label), not the node's own local
    // (pre-rotation) size. Nothing in this metadata path previously read rotation at all (unlike
    // the Affinity/IDML path's walkFrameElement, which already does this same atan2-on-
    // absoluteTransform computation for shapes -- ported verbatim here). This corrupted TWO
    // things downstream: the w/h/x/y baked into meta (the JSX rebuilds an unrotated Area Text box
    // sized to the ROTATED footprint -- a 4pt-wide box for "STARTERS", so every character wraps to
    // its own line) and the isSingleLine/isPoint heuristic below (a short single-line rotated
    // label reads as "tall" via its rotated AABB height and gets misclassified as multi-line Area
    // Text instead of Point Text -- Point Text is left untouched by the merge script and keeps
    // whatever rotation Illustrator's own SVG import already applied correctly, so fixing the
    // classification alone fixes single-line rotated labels with no JSX changes needed). Confirmed
    // live on a real export (a menu's sideways section-header column labels rendering as a
    // vertical stack of single letters).
    var rotDeg = 0;
    try {
      if (tn.absoluteTransform) {
        rotDeg = (Math.atan2(tn.absoluteTransform[1][0], tn.absoluteTransform[0][0]) * 180) / Math.PI;
      }
    } catch (eRot) {}
    var isRotated = Math.abs(rotDeg) > 0.05;
    var align = "LEFT";
    try { if (tn.textAlignHorizontal) align = tn.textAlignHorizontal; } catch(e) {}
    // Key must match the SVG id= that prepareTextNames created.
    // tn.id can change after detachAndOutline(), but tn.name is stable.
    // Name format: "TID_<id>__<readableText>" — extract the TID portion before "__"
    var tnName = tn.name || "";
    var tidPart = tnName.split("__")[0]; // e.g. "TID_I296_7771;2_874"
    var key = prefix + tidPart.replace(/[:;]/g, "_"); // normalize semicolons
    
    var fontSize = 12;
    try { 
      var fsVal = (tn.fontSize === figma.mixed) ? tn.getRangeFontSize(0, 1) : tn.fontSize;
      if (typeof fsVal === "number") fontSize = fsVal;
    } catch(e) {}

    var lineHeight = 0;
    try {
      if (tn.lineHeight === figma.mixed) {
        lineHeight = -1; // Let Illustrator use Auto leading for mixed blocks
      } else {
        var lhData = tn.lineHeight;
        if (lhData) {
          if (lhData.unit === "PIXELS") {
            lineHeight = lhData.value;
          } else if (lhData.unit === "PERCENT") {
            lineHeight = (fontSize * lhData.value) / 100;
          }
        }
      }
    } catch(e) {}

    var paragraphSpacing = 0;
    try {
      var psVal = (tn.paragraphSpacing === figma.mixed) ? tn.getRangeParagraphSpacing(0, 1) : tn.paragraphSpacing;
      if (typeof psVal === "number") paragraphSpacing = psVal;
    } catch(e) {}

    var letterSpacing = 0;
    try {
      var lsData = (tn.letterSpacing === figma.mixed) ? tn.getRangeLetterSpacing(0, 1) : tn.letterSpacing;
      if (lsData) {
        if (lsData.unit === "PERCENT") {
          letterSpacing = lsData.value * 10;
        } else if (lsData.unit === "PIXELS") {
          if (fontSize > 0) letterSpacing = (lsData.value / fontSize) * 1000;
        }
      }
    } catch(e) {}

    var alignV = "TOP";
    try { if (tn.textAlignVertical) alignV = tn.textAlignVertical; } catch(e) {}

    // "Vertical trim" (Basics panel): "Standard" (default, tn.leadingTrim === "NONE") reserves
    // the font's normal leading space above the first line / below the last line, same as a
    // browser's line box. "Cap height to baseline" (tn.leadingTrim === "CAP_HEIGHT") removes that
    // reserved space so the glyphs sit flush against the text box edges -- which is how
    // Illustrator's own Area Text always renders (it has no equivalent "standard" leading mode).
    // Record which one Figma used so the JSX can compensate only when needed (see rebuildAsAreaText
    // in ui.html) instead of assuming one or the other for every text node.
    var vertTrim = 0; // 0 = Standard (default) -- most text nodes never set this explicitly
    try { if (tn.leadingTrim === "CAP_HEIGHT") vertTrim = 1; } catch(e) {}

    var ff = "", fs = "";
    try {
      if (tn.fontName && tn.fontName !== figma.mixed) {
        ff = tn.fontName.family || "";
        fs = tn.fontName.style || "";
      } else if (tn.fontName === figma.mixed) {
        var fn0 = tn.getRangeFontName(0, 1);
        if (fn0 && fn0 !== figma.mixed) {
          ff = fn0.family || "";
          fs = fn0.style || "";
        }
      }
    } catch(e) {}

    var segments = [];
    try {
      if (tn.getStyledTextSegments) {
        // DEFENSIVE (2026-08): load every font this node actually uses BEFORE reading its styled
        // segments. Not confirmed as the root cause of a real bug (getStyledTextSegments' numeric
        // fields are documented to not require this), but real exports have shown this exact node
        // shape -- three genuinely different-sized runs (numeral/header/body) sharing one text
        // layer -- sometimes come back merged into two segments instead of three, and this call is
        // cheap, already used elsewhere in this file for the same node shape, and provably can't
        // make the read less accurate. Safe to try without risking anything already working.
        await loadAllFontsForNode(tn);
        var segs = tn.getStyledTextSegments(["fontName", "fontSize", "lineHeight", "letterSpacing", "paragraphSpacing"]);
        for (var si = 0; si < segs.length; si++) {
          var s = segs[si];
          var segFF = "", segFS = "";
          if (s.fontName && s.fontName !== figma.mixed) {
            segFF = s.fontName.family || "";
            segFS = s.fontName.style || "";
          } else {
            try {
              var sFn = tn.getRangeFontName(s.start, Math.min(s.start + 1, tn.characters.length));
              if (sFn && sFn !== figma.mixed) {
                segFF = sFn.family || "";
                segFS = sFn.style || "";
              }
            } catch(e) {}
          }
          
          var segSize = 12;
          if (s.fontSize && s.fontSize !== figma.mixed) segSize = s.fontSize;
          else {
              try { segSize = tn.getRangeFontSize(s.start, Math.min(s.start + 1, tn.characters.length)) || 12; } catch(e) {}
          }
          
          // Figma's "Auto" line-height (unit === "AUTO", the DEFAULT and overwhelmingly common
          // case -- most text never gets an explicit line-height override) matched neither PIXELS
          // nor PERCENT here, so segLh silently stayed at -1 ("unset") for any such segment.
          // Downstream (Pass 4's per-segment character-style application in ui.html), an unset
          // seg.lh falls back to the outer meta.lh -- effectively the FIRST/representative
          // segment's own line-height (typically a header) -- applied to every OTHER "Auto"
          // segment regardless of ITS OWN font size. That's what actually broke mixed-size text:
          // a smaller body paragraph after a larger Auto-line-height header silently inherited the
          // header's line-height instead of one proportional to its own size. Use the same "Auto
          // line height ~= 1.25x font size" approximation already established elsewhere in this
          // codebase (see estLh below) so every segment gets a real, size-proportional value
          // instead of falling through to another segment's.
          var segLh = -1;
          if (s.lineHeight && s.lineHeight !== figma.mixed) {
              if (s.lineHeight.unit === "PIXELS") segLh = s.lineHeight.value;
              else if (s.lineHeight.unit === "PERCENT") segLh = segSize * (s.lineHeight.value / 100);
              else if (s.lineHeight.unit === "AUTO") segLh = segSize * 1.25;
          } else {
              try {
                  var sLh = tn.getRangeLineHeight(s.start, Math.min(s.start + 1, tn.characters.length));
                  if (sLh && sLh !== figma.mixed) {
                      if (sLh.unit === "PIXELS") segLh = sLh.value;
                      else if (sLh.unit === "PERCENT") segLh = segSize * (sLh.value / 100);
                      else if (sLh.unit === "AUTO") segLh = segSize * 1.25;
                  }
              } catch(e) {}
          }
          
          var segLs = 0;
          if (s.letterSpacing && s.letterSpacing !== figma.mixed) {
              if (s.letterSpacing.unit === "PIXELS") segLs = s.letterSpacing.value * 1000 / segSize;
              else if (s.letterSpacing.unit === "PERCENT") segLs = s.letterSpacing.value * 10;
          }

          // ROOT CAUSE (2026-09): the node-level `paragraphSpacing` a few lines above this loop
          // (var paragraphSpacing = ...) samples ONLY the FIRST paragraph's value via
          // getRangeParagraphSpacing(0, 1) whenever it's figma.mixed across the node, then ui.html
          // blanket-applies that ONE sampled value to EVERY paragraph in the merged frame
          // (applyParagraphJustification's `p.paragraphAttributes.spaceAfter = meta.ps * SCALE`
          // loop). Real designed multi-paragraph text commonly uses a genuinely DIFFERENT
          // paragraphSpacing per paragraph type -- e.g. a small heading->body gap vs a larger gap
          // between one item's body and the next item's heading -- so stamping one sampled value
          // everywhere produces gaps that don't match Figma's real per-paragraph intent, and look
          // inconsistent across otherwise-identical repeated blocks (a menu's repeated dish
          // heading/body pairs, confirmed live). This EXACT class of bug was already found and
          // fixed for the Affinity/IDML sibling path (extractTextDataWA above, which reads
          // "paragraphSpacing" per styled segment instead of once for the whole node) -- ported
          // the same per-segment capture here so the Illustrator/SVG+JSX path has the same real,
          // per-paragraph ground truth available instead of one node-wide guess.
          var segPs = 0;
          if (typeof s.paragraphSpacing === "number") segPs = s.paragraphSpacing;
          else {
              try {
                  var sPs = tn.getRangeParagraphSpacing(s.start, Math.min(s.start + 1, tn.characters.length));
                  if (typeof sPs === "number") segPs = sPs;
              } catch(e) {}
          }

          segments.push({
            start: s.start,
            end: s.end,
            ff: segFF,
            fs: segFS,
            s: segSize,
            lh: segLh,
            ls: segLs,
            ps: segPs
          });
        }
      }
    } catch(e) {}

    // LIST ITEMS (bullets / numbering). Figma's SVG export drops the list markers, so the JSX re-creates them
    // (marker + tab + hanging indent). Read separately from `segments` so list attributes never split the
    // style segments. Only present when the text really has a list -- other metadata is unchanged.
    var lists = null;
    try {
      if (tn.getStyledTextSegments) {
        var lsegs = tn.getStyledTextSegments(["listOptions", "indentation", "listSpacing"]);
        for (var li = 0; li < lsegs.length; li++) {
          var lg = lsegs[li];
          var lt = (lg.listOptions && lg.listOptions !== figma.mixed && lg.listOptions.type) ? lg.listOptions.type : "NONE";
          if (lt === "NONE") continue;
          if (!lists) lists = [];
          lists.push({
            start: lg.start,
            end: lg.end,
            t: lt === "ORDERED" ? "O" : "U",
            ind: (typeof lg.indentation === "number" && lg.indentation > 0) ? lg.indentation : 1,
            sp: (typeof lg.listSpacing === "number") ? lg.listSpacing : 0
          });
        }
      }
    } catch(eList) {}

    var autoResize = "";
    try { if (tn.textAutoResize) autoResize = tn.textAutoResize; } catch(e) {}
    var chars = tn.characters || "";

    var estLh = lineHeight > 0 ? lineHeight : (fontSize * 1.25);
    // Use the node's true LOCAL height for this check when rotated -- see the rotDeg comment
    // above. abs.height here would be the rotated page-space AABB height, which is tall for a
    // 90-degree single-line label and wrongly fails this check.
    var singleLineCheckH = abs.height;
    if (isRotated) { try { singleLineCheckH = tn.height; } catch (eLH) {} }
    var isSingleLine = (singleLineCheckH <= estLh * 1.5);

    var isPoint = false;
    if (autoResize === "WIDTH_AND_HEIGHT") {
        isPoint = true;
    } else if (isSingleLine && chars.indexOf("\n") === -1) {
        // If the text is rendered as a single line and has no explicit line breaks,
        // ALWAYS treat it as Point Text to prevent overset text or unwanted wrapping.
        isPoint = true;
    }

    // Illustrator's Area Text ALWAYS renders flush against the first line's cap height -- it has
    // no scriptable equivalent of Figma's "Standard" vertical trim (confirmed: on at least one
    // real Illustrator install, the AreaTypeOptions object needed to control this is entirely
    // absent from the scripting DOM, and an approximated position offset was tried and abandoned
    // because the real gap depends on each font's actual ascent/descent metrics -- verified NOT to
    // scale predictably from just fontSize/lineHeight, even within the same font family). Rather
    // than approximate that gap ourselves, get FIGMA's own layout engine to remove it: temporarily
    // flip this node to "Cap height to baseline" trim, read the bounding box IT recomputes (which
    // correctly accounts for the real font metrics, since Figma has them), then flip back
    // immediately so the user's actual file is never left modified. The SVG for this frame was
    // already exported before this function runs (see the exportAsync call at the call site), so
    // this can't affect the exported visuals -- it only affects the box position/size WE compute
    // for the JSX. Manually verified (2026-08) to produce pixel-perfect position for hug-height
    // ("HEIGHT" autoResize), multi-line, currently-Standard-trim area text, for ALL THREE vertical
    // alignments (TOP/CENTER/BOTTOM) -- CENTER/BOTTOM additionally require the matching
    // Illustrator-side Area Type Options "Align" to be set (see applyVerticalAlignment in
    // ui.html), since Figma's trim only fixes the box's own geometry, not how Illustrator
    // internally positions text within it. Scoped tightly to what was actually verified:
    //   - Fixed-height boxes ("NONE" autoResize): the bounding box doesn't change with trim at all
    //     for a fixed-size box (it's fixed BY DEFINITION), so this trick has nothing to read --
    //     would be a silent no-op, and is skipped rather than paying for a pointless font-load +
    //     property round-trip. Those rely entirely on the Illustrator-side Align action instead.
    //   - Point text (isPoint): irrelevant, points aren't positioned from abs.height.
    //   - Already-CAP_HEIGHT nodes (vertTrim === 1): nothing to correct.
    //
    // AUTO LAYOUT CAVEAT: if this node is a child of a Figma Auto Layout frame (parent.layoutMode
    // !== "NONE"), Figma's layout engine actively reflows the whole stack whenever a child's
    // effective size changes -- and flipping leadingTrim to CAP_HEIGHT does exactly that (it
    // shrinks the reported height). For a standalone node that's harmless: only ITS OWN bounding
    // box changes. For an Auto Layout child, the reflow can shift/resize the box we're about to
    // read as a SIDE EFFECT of the toggle, contaminating the very measurement this trick exists to
    // get right. Temporarily detach the node from the layout flow first (layoutPositioning =
    // "ABSOLUTE" -- a documented Figma API for exactly this: it preserves the node's current
    // resolved position, it doesn't relocate it), do the trim measurement in isolation exactly
    // like a standalone node would see it, then restore BOTH properties in the finally block --
    // same "flip, measure, always flip back" pattern already trusted for leadingTrim itself, so
    // the user's actual file is never left modified either way.
    var isAutoLayoutChild = false;
    try { isAutoLayoutChild = !!(tn.parent && "layoutMode" in tn.parent && tn.parent.layoutMode !== "NONE"); } catch(eAL) {}
    // Captured alongside trimmedAbs below, while leadingTrim is still CAP_HEIGHT (the finally
    // block reverts it before metaList.push runs) -- the rotation-aware local height computed
    // later needs the SAME trim correction tn.height already reflects at this exact moment, or a
    // rotated node in this branch would silently lose the CAP_HEIGHT fix.
    var trimmedLocalH = null;
    if (!isPoint && vertTrim === 0 && autoResize === "HEIGHT") {
        var origLayoutPositioning = null;
        try {
            await loadAllFontsForNode(tn);
            // Detaching the node shrinks a hug-size parent, and a parent aligned to the bottom/centre/space-between of
            // ITS parent then moves (an Intro block holding two paragraphs jumped 130 px). The node moves with it, so
            // its page position after the flip is wrong. The node keeps its offset inside the parent, so remember the
            // parent's position now and subtract how far it moved.
            var parentBefore = null;
            if (isAutoLayoutChild) {
                try { var pb = tn.parent.absoluteBoundingBox; if (pb) parentBefore = { x: pb.x, y: pb.y }; } catch(ePb) {}
                try { origLayoutPositioning = tn.layoutPositioning; tn.layoutPositioning = "ABSOLUTE"; } catch(eDetach) {}
            }
            tn.leadingTrim = "CAP_HEIGHT";
            var trimmedAbs = tn.absoluteBoundingBox;
            if (trimmedAbs) {
                var parentDx = 0, parentDy = 0;
                if (parentBefore) {
                    try {
                        var pa = tn.parent.absoluteBoundingBox;
                        if (pa) { parentDx = pa.x - parentBefore.x; parentDy = pa.y - parentBefore.y; }
                    } catch(ePa) {}
                }
                var fixedAbs = { x: trimmedAbs.x - parentDx, y: trimmedAbs.y - parentDy, width: trimmedAbs.width, height: trimmedAbs.height };
                // Trimming only removes space above the first line and below the last, so the box can only get
                // smaller, by less than one line at each end. Anything else means the measurement is unreliable:
                // keep the untrimmed box (today's behaviour before this correction) rather than a wrong one.
                var trimTop = fixedAbs.y - abs.y;
                var trimBottom = (abs.y + abs.height) - (fixedAbs.y + fixedAbs.height);
                var trimMax = estLh + 1;
                if (Math.abs(fixedAbs.x - abs.x) < 1 && trimTop > -0.5 && trimTop < trimMax && trimBottom > -0.5 && trimBottom < trimMax) {
                    abs = fixedAbs; vertTrim = 1; trimmedLocalH = tn.height;
                }
            }
        } catch(eTrim) {
            // Leave abs/vertTrim exactly as originally computed (today's behavior) -- if font
            // loading or the property write fails for any reason, this node just doesn't get the
            // correction, same as before this change existed. Never allowed to break the export.
        } finally {
            try { tn.leadingTrim = "NONE"; } catch(eRestore) {}
            if (origLayoutPositioning !== null) {
                try { tn.layoutPositioning = origLayoutPositioning; } catch(eReattach) {}
            }
        }
    }

    // Real fill color + its Figma Style/Variable name (if bound), for consumers that never see
    // the plain SVG's own fill attribute -- the Affinity IDML path's rich-text branch (buildIdmlPackage
    // in ui.html) builds real text runs straight from this metadata instead of the flat SVG
    // text/tspan parse, and that parse is the only place a __SWATCH_ tag (applyAllTags, above)
    // ever gets read from. Without this, every IDML text run fell back to a hardcoded black fill.
    var fillColorRgb = null, fillStyleName = null, fillOpacity = null;
    try {
      if (Array.isArray(tn.fills) && tn.fills.length > 0 && tn.fills[0].type === "SOLID" && tn.fills[0].visible !== false) {
        var fc0 = tn.fills[0].color;
        fillColorRgb = "rgb(" + Math.round(fc0.r * 255) + "," + Math.round(fc0.g * 255) + "," + Math.round(fc0.b * 255) + ")";
        // Paint-level opacity (SVG fill-opacity). Illustrator's SVG import drops it on text, so the
        // JSX restores it from here. Left null when fully opaque so existing metadata is unchanged.
        if (typeof tn.fills[0].opacity === "number" && tn.fills[0].opacity < 0.999) fillOpacity = Math.round(tn.fills[0].opacity * 1000) / 1000;
      }
    } catch (eFc) {}
    // The text layer's OWN opacity (Figma node opacity, e.g. 60%) is exported as <text opacity>, which
    // Illustrator imports on the point frame -- but the JSX rebuilds merged text as a NEW frame (area
    // text) and the opacity was lost (test case 15: 60% text came back at 100%). Fold it into `fo`, the
    // value the JSX re-applies as the frame's opacity, so fill opacity x layer opacity survives the rebuild.
    try {
      if (typeof tn.opacity === "number" && tn.opacity < 0.999) {
        fillOpacity = Math.round((fillOpacity === null ? 1 : fillOpacity) * tn.opacity * 1000) / 1000;
      }
    } catch (eNo) {}
    try {
      fillStyleName = await getStyleName(tn.fillStyleId);
      if (!fillStyleName) fillStyleName = await getBoundColorVariableName(tn, "fills");
    } catch (eFcName) {}

    // Rotation-aware final geometry: for a rotated node, replace the rotated-AABB-derived x/y/w/h
    // with the node's true local (pre-rotation) size and its local origin's mapped page position
    // (absoluteTransform's own translation column -- same indexing already relied on elsewhere in
    // this file, e.g. walkFrameElement's bounds.x/y for the Affinity path). Point Text (the common
    // case once isSingleLine above is corrected) never reads this w/h/x/y at all -- it's only
    // consumed by the Area Text rebuild path, which still doesn't apply rotation itself, so a
    // rotated node that genuinely needs Area Text (multi-line) will come out correctly SIZED and
    // POSITIONED but not yet rotated. That residual gap is real but out of scope here: no rotated
    // multi-line case has been found in practice, and getting Illustrator's rotate() pivot/sign
    // convention right needs a live test case to verify against (the IDML path's equivalent fix
    // was only trusted after a live round-trip probe -- see ui.html's rotDeg comment near
    // walkElementToItem).
    var finalX = abs.x - frameAbs.x, finalY = abs.y - frameAbs.y, finalW = abs.width, finalH = abs.height;
    if (isRotated) {
      try {
        var mt = tn.absoluteTransform;
        finalX = mt[0][2] - frameAbs.x;
        finalY = mt[1][2] - frameAbs.y;
        finalW = tn.width;
        finalH = (trimmedLocalH != null) ? trimmedLocalH : tn.height;
      } catch (eFin) {}
    }

    metaList.push({
      k: key,
      x: finalX,
      y: finalY,
      w: finalW,
      h: finalH,
      rot: rotDeg,
      a: align,
      v: alignV,
      s: fontSize,
      lh: lineHeight,
      ls: letterSpacing,
      ps: paragraphSpacing,
      pt: isPoint ? 1 : 0,
      aw: (autoResize === "WIDTH_AND_HEIGHT") ? 1 : 0,
      vt: vertTrim,
      al: isAutoLayoutChild ? 1 : 0, // was this node a child of a Figma Auto Layout frame? (diagnostic)
      ff: ff,
      fs: fs,
      segments: segments,
      lists: lists,
      chars: chars,
      fc: fillColorRgb,
      fcName: fillStyleName,
      fo: fillOpacity
    });
  }
  
  // No longer inject into SVG — metadata is sent via message and baked into JSX
  return { svgString: svgString, metaList: metaList };
}

function spliceLinkedImage(svgString, svgId, fallbackX, fallbackY, fallbackW, fallbackH, imgPath, preferFallbackGeom) {
  // Illustrator mispositions <image x/y> when sibling of clip-path groups.
  // Fix: use <g transform="translate(x,y)"> with <image x="0" y="0">.
  var eid = escapeRegex(svgId);

  // Match self-closing elements: <rect>, <path>, <circle>, <ellipse>, <use>, <image>
  var elemRe = new RegExp('<(?:rect|path|circle|ellipse|use|image)\\b([^>]*\\bid="'+eid+'"[^>]*?)(?:\\/>|>[\\s\\S]*?<\\/image>)');
  var match = svgString.match(elemRe);
  if (match) {
    var fullTag = match[0];
    var attrs = match[1];

    var xMatch = attrs.match(/\bx="([^"]+)"/);
    var yMatch = attrs.match(/\by="([^"]+)"/);
    var wMatch = attrs.match(/\bwidth="([^"]+)"/);
    var hMatch = attrs.match(/\bheight="([^"]+)"/);

    // A rotated/flipped raster layer: the SVG element's own x/y/width/height are its UNROTATED local
    // geometry (rotation lives in a transform that this splice discards), but the exported PNG
    // already has the rotation baked in and is the node's visual bounding box. Using the tag values
    // placed a 90-degree-rotated full-page photo as an un-rotated landscape box far below the page
    // (OT Brochure page 3 background). For those nodes use the visual box passed in by the caller.
    var tagX = (xMatch && !preferFallbackGeom) ? parseFloat(xMatch[1]) : fallbackX;
    var tagY = (yMatch && !preferFallbackGeom) ? parseFloat(yMatch[1]) : fallbackY;
    var tagW = (wMatch && !preferFallbackGeom) ? parseFloat(wMatch[1]) : fallbackW;
    var tagH = (hMatch && !preferFallbackGeom) ? parseFloat(hMatch[1]) : fallbackH;

    var imgTag = '<g id="'+svgId+'" transform="translate('+tagX+','+tagY+')">' +
      '<image x="0" y="0" width="'+tagW+'" height="'+tagH+
      '" preserveAspectRatio="none" xlink:href="'+imgPath+'"/></g>';

    return svgString.replace(fullTag, imgTag);
  }

  // Fallback to matching <g id="svgId">
  var gOpenRe = new RegExp('<g\\b[^>]*\\bid="'+eid+'"[^>]*>');
  var gMatch = svgString.match(gOpenRe);
  if (gMatch) {
    var gStart = svgString.indexOf(gMatch[0]), gEnd = findClosingG(svgString, gStart);
    if (gEnd > gStart) {
      var imgTag = '<g id="'+svgId+'" transform="translate('+fallbackX+','+fallbackY+')">' +
        '<image x="0" y="0" width="'+fallbackW+'" height="'+fallbackH+
        '" preserveAspectRatio="none" xlink:href="'+imgPath+'"/></g>';
      return svgString.slice(0,gStart)+imgTag+svgString.slice(gEnd);
    }
  }

  return null;
}

function extractSvgParts(svgString) {
  // 1. Identify and extract the content BETWEEN the first <svg...> and last </svg>
  var svgMatch = svgString.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!svgMatch) {
    return { defs: "", content: svgString };
  }
  var innerContent = svgMatch[1].trim();

  // 2. Identify all defs inside that content
  var defsContent = [], dm, defsRe = /<defs[^>]*>([\s\S]*?)<\/defs>/gi;
  while ((dm = defsRe.exec(innerContent)) !== null) {
    defsContent.push(dm[1]);
  }

  // 3. Strip defs and orphaned xlink:href uses from the remaining content
  var content = innerContent.replace(/<defs[^>]*>[\s\S]*?<\/defs>/gi, '').trim();
  content = content.replace(/<use\b[^>]*xlink:href="#image[^"]*"[^>]*\/>/g, '');

  // 4. Clean up defs content (remove raw base64 images that we replaced with linked ones)
  var rawDefs = defsContent.join('\n');
  rawDefs = rawDefs.replace(/<image\b[^>]*xlink:href="data:image[^"]*"[^>]*\/>/g, '');
  var cleanDefs = rawDefs.trim() ? '<defs>\n' + rawDefs.trim() + '\n</defs>' : '';

  return { defs: cleanDefs, content: content };
}

function safeFileName(name, index) {
  return "img_"+index+"_"+name.replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,40)+".png";
}

function fixMissingFillNone(svgStr) {
  // SVG spec: default fill is black. Figma sometimes omits fill="none" on stroke-only
  // shapes. Illustrator applies the black default literally, creating unwanted fills.
  // Fix: add fill="none" to any shape element that has a stroke but no fill attribute.
  var shapeRe = /(<(?:path|rect|circle|ellipse|polygon|polyline|line)\b)((?:[^>'"]*|'[^']*'|"[^"]*")*>)/g;
  return svgStr.replace(shapeRe, function(match, tag, rest) {
    if (rest.indexOf('fill=') !== -1) return match;
    if (rest.indexOf('stroke=') === -1) return match;
    if (rest.indexOf('stroke="none"') !== -1) return match;
    return tag + ' fill="none"' + rest;
  });
}

// Figma emits clip-path rects (and other mask geometry) with a fill (e.g. <rect fill="white">)
// inside <clipPath> blocks. Per SVG spec only the geometry matters for clipping, but Illustrator's
// SVG importer honours that fill, so an outline clip (the AEES star logo) imports with a white
// fill that renders as a stray white box behind the clipped art. Strip any fill/stroke on shapes
// inside <clipPath> definitions so clip masks stay fill-less at the source.
function stripClipPathFills(svgStr) {
  return svgStr.replace(/<clipPath\b[^>]*>[\s\S]*?<\/clipPath>/g, function(clipBlock) {
    return clipBlock.replace(/(<(?:path|rect|circle|ellipse|polygon|polyline|line)\b[^>]*?)(\sfill="[^"]*"|\sfill='[^']*')/g, '$1 fill="none"');
  });
}

// Figma writes alpha masks as <mask style="mask-type:alpha"> with whatever colour the mask layer has (often
// grey). Illustrator ignores mask-type and reads it as a LUMINANCE mask, so grey #D9D9D9 left the masked art
// about 15% see-through (test FX 47). Only alpha counts in an alpha mask, so painting its shapes white is
// exactly equivalent (fill/stop opacity is kept).
function whitenAlphaMasks(svgStr) {
  var gradientIds = {};
  svgStr = svgStr.replace(/<mask\b[^>]*mask-type:\s*alpha[^>]*>[\s\S]*?<\/mask>/g, function(block) {
    var m, re = /(?:fill|stroke)="url\(#([^)"]+)\)"/g;
    while ((m = re.exec(block)) !== null) gradientIds[m[1]] = true;
    return block.replace(/\b(fill|stroke)="(?!none\b|url\()[^"]*"/g, '$1="white"');
  });
  for (var id in gradientIds) {
    var esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    svgStr = svgStr.replace(new RegExp('<(linearGradient|radialGradient)\\b[^>]*\\bid="' + esc + '"[^>]*>[\\s\\S]*?</\\1>'), function(g) {
      return g.replace(/stop-color="[^"]*"/g, 'stop-color="white"').replace(/<stop(?![^>]*stop-color)/g, '<stop stop-color="white"');
    });
  }
  return svgStr;
}

function dumpNodeHierarchy(n) {
  if (!n) return null;
  var info = {
    id: n.id,
    name: n.name,
    type: n.type,
    visible: n.visible,
    x: n.x,
    y: n.y,
    width: n.width,
    height: n.height,
    isMask: n.isMask,
    maskType: n.maskType,
    absoluteBoundingBox: n.absoluteBoundingBox,
    relativeTransform: n.relativeTransform
  };
  if (n.fills && Array.isArray(n.fills)) {
    info.fills = n.fills.map(function(f) {
      return { type: f.type, scaleMode: f.scaleMode, imageTransform: f.imageTransform, opacity: f.opacity };
    });
  }
  if ("children" in n && n.children && n.children.length) {
    info.children = n.children.map(dumpNodeHierarchy);
  }
  return info;
}

/* =============================================================================
   Affinity/IDML native scene walker

   Ported from E:\01-Gdrive\Documents\Antigravity\Figma-to-Indesign-and-print
   (src/plugin/scene-walker.ts + src/core/utils/svg-path.ts), a sibling plugin's
   real-world-debugged Figma-node-tree walker. Replaces the lossy SVG-round-trip
   (svgFrameToJSON in ui.html) that used to feed the Affinity/IDML export path --
   see CONTEXT in the task that introduced this block for the full rationale.

   Adaptations from the source (this plugin has no PDF-export usage anywhere):
     - Every node.exportAsync({format:'PDF'}) fallback in the source (masked-group
       flattening, complex-gradient/image-fill rasterization, generic VECTOR/STAR/
       POLYGON/BOOLEAN_OPERATION fallback) is replaced with
       node.exportAsync({format:'PNG', constraint:{type:'SCALE', value:4}}) --
       4x matches this plugin's own existing raster-export convention elsewhere
       in this file. Placement uses node.absoluteRenderBounds directly (no
       PDF-vs-render-bounds override logic needed for a raster export).
     - Reuses this plugin's OWN getStyleName/getVariableName/getBoundColorVariableName
       (above) instead of porting resolvePaintStyleName fresh.
     - Images are base64-encoded (toBase64, above) so they survive the
       postMessage/JSON round-trip to ui.html -- raw Uint8Array does not
       serialize cleanly through postMessage.
     - Dropped: pdfBounds (was PDF-specific reference data, unused downstream),
       the TEXT-node "also export a reference PNG" branch (vestigial/unused by
       the IDML consumer), effects extraction (FPEffect -- IDML has no shadow/
       blur equivalent this exporter emits, so it's dead weight to carry through
       postMessage for every element).
     - clipsContent-based clip-region geometry clipping (svg-path.ts's
       clipPolygonToRect/clipOpenPolylineToRect/rectFullyOutside/intersectClipRect)
       is intentionally NOT ported -- this is a real, documented gap in the
       SOURCE project too (its own comments call it out as unapplied), not a new
       gap introduced here. clipContent is still captured on the element in case
       a future pass wants it.
============================================================================= */

// ---- ported from svg-path.ts: parseSimpleSvgPath (SVG path 'd' -> IDML-ready
// bezier points, single-subpath only; returns null for anything it can't
// handle exactly -- callers MUST treat null as "fall back to rasterizing",
// never guess) ----
function waTokenizeSvgPath(d) {
  var re = /([MLHVCSQTZmlhvcsqtz])|(-?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
  var tokens = [], m;
  while ((m = re.exec(d))) {
    if (m[1]) tokens.push(m[1]); else tokens.push(parseFloat(m[2]));
  }
  return tokens;
}

function parseSimpleSvgPath(d) {
  if (!d || typeof d !== "string") return null;
  var tokens = waTokenizeSvgPath(d);
  if (tokens.length === 0) return null;
  var points = [];
  var cx = 0, cy = 0, sx = 0, sy = 0, started = false, closed = false;
  var lastCubicCtrl = null, lastQuadCtrl = null;
  function setLastRight(x, y) {
    var prev = points[points.length - 1];
    if (prev) { prev.rx = x; prev.ry = y; }
  }
  var i = 0, cmd = "";
  while (i < tokens.length) {
    var tok = tokens[i];
    if (typeof tok === "string") { cmd = tok; i++; }
    if (cmd === "") return null;
    var upper = cmd.toUpperCase();
    var rel = cmd !== upper;
    if (upper === "Z") {
      closed = true; cx = sx; cy = sy; i++;
      if (i < tokens.length) return null; // trailing data after close = compound/malformed
      continue;
    }
    if (upper === "M") {
      if (started) return null; // a second moveto = a second subpath = compound path
      var mx = tokens[i], my = tokens[i + 1];
      if (typeof mx !== "number" || typeof my !== "number") return null;
      i += 2;
      cx = rel ? cx + mx : mx;
      cy = rel ? cy + my : my;
      sx = cx; sy = cy;
      points.push({ ax: cx, ay: cy, lx: cx, ly: cy, rx: cx, ry: cy });
      started = true;
      lastCubicCtrl = null; lastQuadCtrl = null;
      cmd = rel ? "l" : "L"; // implicit lineto for extra coordinate pairs
      continue;
    }
    if (!started) return null;
    if (upper === "L") {
      var lx2 = tokens[i], ly2 = tokens[i + 1];
      if (typeof lx2 !== "number" || typeof ly2 !== "number") return null;
      i += 2;
      cx = rel ? cx + lx2 : lx2;
      cy = rel ? cy + ly2 : ly2;
      points.push({ ax: cx, ay: cy, lx: cx, ly: cy, rx: cx, ry: cy });
      lastCubicCtrl = null; lastQuadCtrl = null;
    } else if (upper === "H") {
      var hx = tokens[i];
      if (typeof hx !== "number") return null;
      i += 1;
      cx = rel ? cx + hx : hx;
      points.push({ ax: cx, ay: cy, lx: cx, ly: cy, rx: cx, ry: cy });
      lastCubicCtrl = null; lastQuadCtrl = null;
    } else if (upper === "V") {
      var vy = tokens[i];
      if (typeof vy !== "number") return null;
      i += 1;
      cy = rel ? cy + vy : vy;
      points.push({ ax: cx, ay: cy, lx: cx, ly: cy, rx: cx, ry: cy });
      lastCubicCtrl = null; lastQuadCtrl = null;
    } else if (upper === "C") {
      var argsC = tokens.slice(i, i + 6);
      if (argsC.length < 6 || argsC.some(function(v) { return typeof v !== "number"; })) return null;
      i += 6;
      var c1x = rel ? cx + argsC[0] : argsC[0], c1y = rel ? cy + argsC[1] : argsC[1];
      var c2x = rel ? cx + argsC[2] : argsC[2], c2y = rel ? cy + argsC[3] : argsC[3];
      var exC = rel ? cx + argsC[4] : argsC[4], eyC = rel ? cy + argsC[5] : argsC[5];
      setLastRight(c1x, c1y);
      points.push({ ax: exC, ay: eyC, lx: c2x, ly: c2y, rx: exC, ry: eyC });
      lastCubicCtrl = { x: c2x, y: c2y }; lastQuadCtrl = null;
      cx = exC; cy = eyC;
    } else if (upper === "S") {
      var argsS = tokens.slice(i, i + 4);
      if (argsS.length < 4 || argsS.some(function(v) { return typeof v !== "number"; })) return null;
      i += 4;
      var c2xS = rel ? cx + argsS[0] : argsS[0], c2yS = rel ? cy + argsS[1] : argsS[1];
      var exS = rel ? cx + argsS[2] : argsS[2], eyS = rel ? cy + argsS[3] : argsS[3];
      var c1xS = lastCubicCtrl ? 2 * cx - lastCubicCtrl.x : cx;
      var c1yS = lastCubicCtrl ? 2 * cy - lastCubicCtrl.y : cy;
      setLastRight(c1xS, c1yS);
      points.push({ ax: exS, ay: eyS, lx: c2xS, ly: c2yS, rx: exS, ry: eyS });
      lastCubicCtrl = { x: c2xS, y: c2yS }; lastQuadCtrl = null;
      cx = exS; cy = eyS;
    } else if (upper === "Q") {
      var argsQ = tokens.slice(i, i + 4);
      if (argsQ.length < 4 || argsQ.some(function(v) { return typeof v !== "number"; })) return null;
      i += 4;
      var qcxQ = rel ? cx + argsQ[0] : argsQ[0], qcyQ = rel ? cy + argsQ[1] : argsQ[1];
      var exQ = rel ? cx + argsQ[2] : argsQ[2], eyQ = rel ? cy + argsQ[3] : argsQ[3];
      var c1xQ = cx + (2 / 3) * (qcxQ - cx), c1yQ = cy + (2 / 3) * (qcyQ - cy);
      var c2xQ = exQ + (2 / 3) * (qcxQ - exQ), c2yQ = eyQ + (2 / 3) * (qcyQ - eyQ);
      setLastRight(c1xQ, c1yQ);
      points.push({ ax: exQ, ay: eyQ, lx: c2xQ, ly: c2yQ, rx: exQ, ry: eyQ });
      lastQuadCtrl = { x: qcxQ, y: qcyQ }; lastCubicCtrl = null;
      cx = exQ; cy = eyQ;
    } else if (upper === "T") {
      var argsT = tokens.slice(i, i + 2);
      if (argsT.length < 2 || argsT.some(function(v) { return typeof v !== "number"; })) return null;
      i += 2;
      var exT = rel ? cx + argsT[0] : argsT[0], eyT = rel ? cy + argsT[1] : argsT[1];
      var qcxT = lastQuadCtrl ? 2 * cx - lastQuadCtrl.x : cx;
      var qcyT = lastQuadCtrl ? 2 * cy - lastQuadCtrl.y : cy;
      var c1xT = cx + (2 / 3) * (qcxT - cx), c1yT = cy + (2 / 3) * (qcyT - cy);
      var c2xT = exT + (2 / 3) * (qcxT - exT), c2yT = eyT + (2 / 3) * (qcyT - eyT);
      setLastRight(c1xT, c1yT);
      points.push({ ax: exT, ay: eyT, lx: c2xT, ly: c2yT, rx: exT, ry: eyT });
      lastQuadCtrl = { x: qcxT, y: qcyT }; lastCubicCtrl = null;
      cx = exT; cy = eyT;
    } else {
      return null; // unsupported command (arcs, etc.)
    }
  }
  if (points.length < 2) return null; // degenerate -- not worth a native polygon
  return { points: points, closed: closed };
}

// Splits one SVG path 'd' string on every top-level M/m (subpath start), returning an array of
// independently-parseable fragments. CONFIRMED live (real "Vector 4" diagnostic data) that Figma
// can put MULTIPLE disconnected "M" moves inside a SINGLE node.vectorPaths[i].data string --
// `node.vectorPaths.length` staying 1 does NOT mean the data is one real subpath. A real example:
// "M 308.5 0 L 308.5 115.5 L 142 282 M 142 282 L 142 150.5 M 142 282 L 0 282 L 0 150.5" (three
// disconnected/branching line segments, one Figma vector layer). The earlier fix only split on
// vectorPaths ARRAY length, which never triggers for this shape -- always call this first, on
// every vectorPaths[i].data, regardless of how many array entries there are; a genuinely simple
// single-subpath entry just comes back as a one-element array, unchanged. No regex assumption
// about M vs m matters here (both start a new subpath, per the SVG spec) -- just split before each.
function splitSvgPathIntoSubpaths(d) {
  if (!d || typeof d !== "string") return [];
  var parts = d.split(/(?=[Mm])/).map(function(s) { return s.trim(); }).filter(function(s) { return s.length > 0; });
  return parts.length > 0 ? parts : [d];
}

// ---- compound-path winding normalization (2026-09-03) ----
// IDML represents a shape with holes as ONE item whose <PathGeometry> carries MULTIPLE
// <GeometryPathType> contours, and Affinity's importer fills them with the NONZERO winding rule
// (all verified live in Affinity 3.2.3 via the Affinity MCP: outer + opposite-wound hole rendered
// a clean donut; outer + two holes rendered "B"; outer + hole + island rendered a bullseye; two
// same-direction contours filled solid). The plugin's earlier "compound shapes are impossible"
// conclusion came from testing multiple <PathPointArray> under ONE <GeometryPathType> -- an
// invalid structure Affinity concatenates into one self-intersecting path. With the correct
// structure, outlined text glyphs / outlined strokes / boolean results can stay real vectors.

// Signed area (shoelace, anchors only) of a closed contour. Sign encodes winding direction
// post-transform, so mirrored/flipped nodes are measured in their final orientation.
function waSignedAreaOfPoints(points) {
  var a = 0;
  for (var i = 0; i < points.length; i++) {
    var p1 = points[i], p2 = points[(i + 1) % points.length];
    a += p1.ax * p2.ay - p2.ax * p1.ay;
  }
  return a / 2;
}

// Ray-casting point-in-polygon against a contour's ANCHORS only. Good enough for glyph-style
// nesting, where a counter sits well inside its outer contour; bezier control hulls are not
// considered, so a pathological anchor-edge-grazing case could mis-depth by one -- which only
// flips that contour's winding and would be visible in any real render check.
function waPointInsideContour(pt, poly) {
  var inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    var xi = poly[i].ax, yi = poly[i].ay, xj = poly[j].ax, yj = poly[j].ay;
    var crosses = ((yi > pt.ay) !== (yj > pt.ay)) &&
      (pt.ax < (xj - xi) * (pt.ay - yi) / ((yj - yi) + (yj - yi === 0 ? 1e-9 : 0)) + xi);
    if (crosses) inside = !inside;
  }
  return inside;
}

// Reverses one contour's traversal: reverse point order AND swap each point's left/right
// handles -- reversing without swapping would turn every incoming handle into an outgoing one
// and kink the curve at every anchor.
function waReverseContour(contour) {
  var pts = contour.points.slice().reverse().map(function(p) {
    return { ax: p.ax, ay: p.ay, lx: p.rx, ly: p.ry, rx: p.lx, ry: p.ly };
  });
  return { points: pts, closed: contour.closed };
}

// Converts an EVEN-ODD-source compound to nonzero-correct winding: contours at even containment
// depth get one direction, odd depth the opposite. Only called for sources whose Figma
// windingRule is EVENODD -- for NONZERO sources the contour directions as given are already
// correct and this function MUST NOT run: it cannot distinguish "counter nested inside a glyph"
// from "primitive overlapping its sibling", and many geometric fonts build glyphs from
// overlapping same-direction primitives (an "H" is stem + stem + crossbar) -- flipping the
// crossbar turns it into a subtracting hole and the glyph renders with thin slivers (the real
// bug this comment exists to prevent; verified by inspecting the live imported compound).
// Depth is computed on transformed, page-space geometry, so a mirrored glyph measures with its
// final handedness. Degenerate zero-area contours are left alone.
function waNormalizeCompoundWinding(contours) {
  var n = contours.length;
  var areas = new Array(n);
  for (var i = 0; i < n; i++) areas[i] = waSignedAreaOfPoints(contours[i].points);
  var out = new Array(n);
  for (var c = 0; c < n; c++) {
    var contour = contours[c];
    if (!isFinite(areas[c]) || Math.abs(areas[c]) < 1e-9) { out[c] = contour; continue; }
    var depth = 0;
    for (var o = 0; o < n; o++) {
      if (o === c || !contours[o].points || contours[o].points.length < 3) continue;
      if (waPointInsideContour(contour.points[0], contours[o].points)) depth++;
    }
    var wantPositive = (depth % 2 === 0);
    var isPositive = areas[c] > 0;
    out[c] = (wantPositive !== isPositive) ? waReverseContour(contour) : contour;
  }
  return out;
}

// Applies a Figma absoluteTransform matrix to every anchor/handle coordinate,
// baking a node's own rotation/scale/flip directly into its path geometry.
function transformPathPoints(points, m) {
  function tx(x, y) {
    return [ m[0][0] * x + m[0][1] * y + m[0][2], m[1][0] * x + m[1][1] * y + m[1][2] ];
  }
  return points.map(function(p) {
    var a = tx(p.ax, p.ay), l = tx(p.lx, p.ly), r = tx(p.rx, p.ry);
    return { ax: a[0], ay: a[1], lx: l[0], ly: l[1], rx: r[0], ry: r[1] };
  });
}

// Same naming convention main.ts's applyPrintGuidesToFrame used in the source project --
// kept here so a prepress overlay this plugin might draw is never mistaken for real artwork.
function isGuideOrMarkerNodeWA(name) {
  return name === "CropMarks" || name === "TrimBox" ||
    (typeof name === "string" && (name.indexOf("[Bleed") === 0 || name.indexOf("[Margin") === 0));
}

function waHasMask(node) {
  if ("isMask" in node && node.isMask) return true;
  if ("children" in node) {
    for (var i = 0; i < node.children.length; i++) {
      if ("isMask" in node.children[i] && node.children[i].isMask) return true;
    }
  }
  return false;
}

function waHasImageOrGradientFill(node) {
  if (!("fills" in node) || !Array.isArray(node.fills)) return false;
  for (var i = 0; i < node.fills.length; i++) {
    var f = node.fills[i];
    if (!f || f.visible === false) continue;
    if (f.type === "IMAGE" || (typeof f.type === "string" && f.type.indexOf("GRADIENT") === 0)) return true;
  }
  return false;
}
function waHasRealImagePaint(node) {
  if (!("fills" in node) || !Array.isArray(node.fills)) return false;
  for (var i = 0; i < node.fills.length; i++) {
    if (node.fills[i] && node.fills[i].visible !== false && node.fills[i].type === "IMAGE") return true;
  }
  return false;
}

async function waExtractImageFill(node) {
  if (!("fills" in node) || !Array.isArray(node.fills)) return null;
  for (var i = 0; i < node.fills.length; i++) {
    var fill = node.fills[i];
    if (fill.visible && fill.type === "IMAGE" && fill.imageHash) {
      try {
        var image = figma.getImageByHash(fill.imageHash);
        if (image) {
          var bytes = await image.getBytesAsync();
          var format = "png";
          if (bytes.length > 3 && bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) format = "jpg";
          return { buffer: bytes, format: format };
        }
      } catch (err) {}
    }
  }
  return null;
}

// A paint's color can be named via a bound Variable (per-paint, checked first) or a Color Style
// (node-level fillStyleId/strokeStyleId) -- reuses THIS plugin's own getVariableName/getStyleName
// (defined above) instead of porting resolvePaintStyleName fresh, per the port instructions.
async function waResolvePaintStyleName(paint, node, styleIdField) {
  try {
    var varId = paint.boundVariables && paint.boundVariables.color && paint.boundVariables.color.id;
    if (varId) {
      var vname = await getVariableName(varId);
      if (vname) return vname;
    }
  } catch (e) {}
  try {
    var styleId = node[styleIdField];
    if (typeof styleId === "string" && styleId) {
      var sname = await getStyleName(styleId);
      if (sname) return sname;
    }
  } catch (e) {}
  return undefined;
}

async function waExtractFills(node) {
  if (!("fills" in node) || !Array.isArray(node.fills)) return [];
  var result = [];
  for (var i = 0; i < node.fills.length; i++) {
    var fill = node.fills[i];
    if (!fill.visible) continue;
    if (fill.type === "SOLID") {
      result.push({
        type: "SOLID",
        color: { r: fill.color.r, g: fill.color.g, b: fill.color.b, a: (fill.opacity == null ? 1 : fill.opacity) },
        opacity: (fill.opacity == null ? 1 : fill.opacity),
        styleName: await waResolvePaintStyleName(fill, node, "fillStyleId"),
        blendMode: fill.blendMode
      });
    } else if (fill.type === "GRADIENT_LINEAR" || fill.type === "GRADIENT_RADIAL" || fill.type === "GRADIENT_ANGULAR") {
      // Gradients are captured (first stop's color survives) but the IDML side flattens every
      // fill to a single solid color for v1 -- documented limitation, not a new one (the SVG-
      // round-trip path this replaces had the exact same "gradient -> flat fill" simplification).
      result.push({
        type: fill.type,
        gradient: {
          stops: fill.gradientStops.map(function(s) {
            return { position: s.position, color: { r: s.color.r, g: s.color.g, b: s.color.b, a: s.color.a } };
          })
        },
        opacity: (fill.opacity == null ? 1 : fill.opacity),
        styleName: await waResolvePaintStyleName(fill, node, "fillStyleId"),
        blendMode: fill.blendMode
      });
    }
  }
  return result;
}

// { "Family|Style": "PostScriptName" } for every font used by the given nodes, read from Figma itself.
async function waResolveFontPsNames(nodes, tempPage) {
  var seen = {}, fonts = [], names = {}, error = "";
  function note(tn) {
    var all = [];
    try { all = tn.getRangeAllFontNames(0, tn.characters.length); } catch (e) {}
    for (var k = 0; k < all.length; k++) {
      var key = all[k].family + "|" + all[k].style;
      if (!seen[key]) { seen[key] = true; fonts.push(all[k]); }
    }
  }
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    if (n.type === "TEXT") note(n);
    else if ("findAllWithCriteria" in n) { var ts = n.findAllWithCriteria({ types: ["TEXT"] }); for (var j = 0; j < ts.length; j++) note(ts[j]); }
  }
  for (var f = 0; f < fonts.length; f++) {
    var t = null;
    try {
      await figma.loadFontAsync(fonts[f]);
      t = figma.createText();
      tempPage.appendChild(t);
      t.fontName = fonts[f];
      t.characters = "Ab";
      var json = await t.exportAsync({ format: "JSON_REST_V1" });
      var doc = json && (json.document || (json.nodes && Object.values(json.nodes)[0] && Object.values(json.nodes)[0].document));
      var ps = doc && doc.style && doc.style.fontPostScriptName;
      if (ps) names[fonts[f].family + "|" + fonts[f].style] = ps;
      else if (!error) error = "export had no fontPostScriptName (" + (doc ? "document keys: " + Object.keys(doc).join(",") + "; style: " + JSON.stringify(doc.style || null).slice(0, 80) : "no document in " + Object.keys(json || {}).join(",")) + ")";
    } catch (e) { if (!error) error = String(e && e.message || e).slice(0, 160); }
    if (t) { try { t.remove(); } catch (eRm) {} }
  }
  return { names: names, error: error, fontCount: fonts.length };
}

async function waExtractStrokes(node, scale) {
  if (!("strokes" in node) || !Array.isArray(node.strokes) || node.strokes.length === 0) return [];
  var strokeWeight = ("strokeWeight" in node && typeof node.strokeWeight === "number") ? node.strokeWeight : 1;
  var s = (typeof scale === "number" && scale > 0) ? scale : 1;
  var result = [];
  for (var i = 0; i < node.strokes.length; i++) {
    var stroke = node.strokes[i];
    if (!stroke.visible || stroke.type !== "SOLID") continue;
    result.push({
      color: { r: stroke.color.r, g: stroke.color.g, b: stroke.color.b, a: (stroke.opacity == null ? 1 : stroke.opacity) },
      weight: strokeWeight * s,
      opacity: (stroke.opacity == null ? 1 : stroke.opacity),
      styleName: await waResolvePaintStyleName(stroke, node, "strokeStyleId")
    });
  }
  return result;
}

// Ported faithfully from scene-walker.ts's extractTextData: median-line-gap AUTO-leading
// measurement, per-run everything, font-loading-before-reading fix. Trimmed fields this
// plugin's IDML consumer doesn't need (paragraphIndent/wrapIndices/opentype) -- documented
// simplification, not carried through the postMessage payload for every text node. leadingTrim
// IS carried (re-added): the sibling project's idml-writer.ts uses it to pick IDML's
// FirstBaselineOffset (CapHeight vs LeadingOffset) on TOP-aligned frames, a real, confirmed
// contributor to text landing lower/taller than Figma's own box -- dropping it here was a real
// regression found by mining that file after a live export showed overset/misplaced text.
async function extractTextDataWA(node, scaleX, scaleY) {
  // Real, documented fix (scene-walker.ts): load every font a mixed-style node uses BEFORE
  // reading its text/style data via getRangeAllFontNames (safe to call unloaded) + loadFontAsync.
  try {
    var fontNames = node.getRangeAllFontNames(0, node.characters.length);
    for (var fi = 0; fi < fontNames.length; fi++) {
      try { await figma.loadFontAsync(fontNames[fi]); } catch (eLoad) {}
    }
  } catch (err) {}

  var characters = node.characters;
  var segments = [];
  var styledSegments = [];
  try {
    styledSegments = node.getStyledTextSegments([
      "fontName", "fontSize", "lineHeight", "letterSpacing", "textDecoration", "textCase", "fills",
      "paragraphSpacing"
    ]);
  } catch (e) {}

  for (var si = 0; si < styledSegments.length; si++) {
    var seg = styledSegments[si];
    var fillColor = { r: 0, g: 0, b: 0, a: 1 };
    if (Array.isArray(seg.fills) && seg.fills.length > 0) {
      var f = null;
      for (var fi2 = 0; fi2 < seg.fills.length; fi2++) {
        if (seg.fills[fi2].type === "SOLID" && seg.fills[fi2].visible !== false) { f = seg.fills[fi2]; break; }
      }
      if (f && f.color) fillColor = { r: f.color.r, g: f.color.g, b: f.color.b, a: (f.opacity == null ? 1 : f.opacity) };
    }
    segments.push({
      start: seg.start, end: seg.end,
      fontFamily: seg.fontName.family, fontStyle: seg.fontName.style,
      fontSize: seg.fontSize * scaleX,
      lineHeight: {
        value: (typeof seg.lineHeight === "object" && "value" in seg.lineHeight)
          ? (seg.lineHeight.unit === "PERCENT" ? seg.lineHeight.value : seg.lineHeight.value * scaleY) : 0,
        unit: (typeof seg.lineHeight === "object" && "unit" in seg.lineHeight) ? String(seg.lineHeight.unit) : "AUTO"
      },
      letterSpacing: {
        value: (typeof seg.letterSpacing === "object" && "value" in seg.letterSpacing)
          ? (seg.letterSpacing.unit === "PERCENT" ? seg.letterSpacing.value : seg.letterSpacing.value * scaleX) : 0,
        unit: (typeof seg.letterSpacing === "object" && "unit" in seg.letterSpacing) ? String(seg.letterSpacing.unit) : "PIXELS"
      },
      textDecoration: String(seg.textDecoration),
      textCase: String(seg.textCase),
      // Real, confirmed gap: Figma's "Paragraph spacing" (space AFTER a paragraph, a genuine
      // per-paragraph design setting distinct from line-height) was never captured -- every
      // paragraph range was forced to SpaceAfter=0 (see the ui.html fix for the "Brand[Enter]
      // Values" heading double-spacing bug), which was correct for a manual-line-break heading
      // (paragraphSpacing defaults to 0 there) but wrong for real designed multi-paragraph body
      // copy with an intentional nonzero gap between statements -- confirmed on a real export
      // where several distinct paragraphs collapsed to zero gap between them.
      paragraphSpacing: (typeof seg.paragraphSpacing === "number" ? seg.paragraphSpacing * scaleY : 0),
      color: fillColor
    });
  }

  // Median (not mean) vertical gap between rendered lines -- Figma's REAL line pitch, used as
  // the leading for AUTO-unit segments (which carry no number of their own). Defensive
  // typeof === 'function' check: getRangeBoundingBoxes is undocumented/not always present.
  //
  // lineBreakIndices (new): the SAME per-character Y-position scan also records the character
  // index where each real Figma-rendered visual line BEGINS (whenever a Y-jump is detected within
  // one paragraph, i.e. Figma auto-wrapped there, not a real \n). Real, confirmed bug this fixes:
  // a naturally-wrapping paragraph can wrap at a DIFFERENT point in Affinity than in Figma
  // (different font metrics -- IDML references fonts by name only, so Affinity resolves "Inter"
  // to whatever its own installed cut is, not Figma's exact one), visibly moving a word from one
  // line to the line above/below and no longer matching the source design at all. No width-margin
  // trick can fix this (that only prevents OVERSET, not wrong wrap POINTS) -- the only reliable
  // fix is to stop trusting the target app's own word-wrap composer for these lines entirely: bake
  // Figma's own real wrap points in as explicit soft line breaks (ui.html's buildTextItem inserts
  // a literal U+2028 LINE SEPARATOR at each one), forcing Affinity to break in exactly the same
  // places Figma did, regardless of any font-substitution-driven composer disagreement.
  var lineGaps = [];
  var lineBreakIndices = [];
  if (typeof node.getRangeBoundingBoxes === "function") {
    var lastMidY = -1;
    for (var ci = 0; ci < characters.length; ci++) {
      var ch = characters[ci];
      if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") { lastMidY = -1; continue; }
      try {
        var boxes = node.getRangeBoundingBoxes(ci, ci + 1);
        if (boxes && boxes.length > 0) {
          var midY = boxes[0].y + boxes[0].height / 2;
          if (lastMidY !== -1 && (midY - lastMidY > 5)) { lineGaps.push(midY - lastMidY); lineBreakIndices.push(ci); }
          lastMidY = midY;
        }
      } catch (e) {}
    }
  }
  var autoLineHeightPt = 0;
  if (lineGaps.length > 0) {
    var sorted = lineGaps.slice().sort(function(a, b) { return a - b; });
    autoLineHeightPt = sorted[Math.floor(sorted.length / 2)] * scaleY;
  } else if (node.textAutoResize === "HEIGHT" || node.textAutoResize === "WIDTH_AND_HEIGHT") {
    autoLineHeightPt = node.height * scaleY;
  }

  var leadingTrim = "NONE";
  try { leadingTrim = String(node.leadingTrim); } catch (eTrim) {}

  // Figma's text stroke (the "outline text" look -- a colored border around every glyph) is a
  // single NODE-level setting, not per-run like fills (getStyledTextSegments has no "strokes"
  // field for TEXT nodes -- confirmed there's no way to query it per-range), so it's read once
  // here and applied uniformly to the whole story. This was a complete gap before: nothing in this
  // pipeline ever read node.strokes/strokeWeight for a TEXT node, so any Figma text using this
  // feature silently lost its outline on import. Confirmed live that Affinity's own
  // CharacterStyleRange StrokeColor/StrokeWeight IS honored (a real rendered outline, not ignored
  // like the shortened-arrowhead-name class of bug) -- this only needed the read added on our side.
  var strokeColor = null, strokeWeightPt = 0;
  try {
    if (Array.isArray(node.strokes) && node.strokes.length > 0) {
      var ts = null;
      for (var tsi = 0; tsi < node.strokes.length; tsi++) {
        if (node.strokes[tsi] && node.strokes[tsi].visible !== false && node.strokes[tsi].type === "SOLID") { ts = node.strokes[tsi]; break; }
      }
      if (ts && ts.color) {
        strokeColor = { r: ts.color.r, g: ts.color.g, b: ts.color.b, a: (ts.opacity == null ? 1 : ts.opacity) };
        strokeWeightPt = (typeof node.strokeWeight === "number" ? node.strokeWeight : 1) * scaleX;
      }
    }
  } catch (eStroke) {}

  return {
    characters: node.characters,
    segments: segments,
    alignH: String(node.textAlignHorizontal),
    alignV: String(node.textAlignVertical),
    autoResize: String(node.textAutoResize),
    autoLineHeightPt: autoLineHeightPt,
    leadingTrim: leadingTrim,
    lineBreakIndices: lineBreakIndices,
    strokeColor: strokeColor,
    strokeWeightPt: strokeWeightPt
  };
}

// Affinity/IDML equivalent of the Illustrator path's own detachAndOutline (processNode, below) --
// a separate function rather than a shared refactor, since strokes needed a slightly different
// positioning fix here (see the "Deliberately NOT restoring outlined.x/y" comment below). Handles
// BOTH Outline Strokes (outlineStroke(), shape/stroke types) and Outline Text (figma.flatten() --
// outlineStroke() on a TextNode is confirmed unreliable per real developer reports, while flatten
// produces clean closed compound glyph contours that the IDML compound emitter handles). Outline
// Text was removed 2026-08-28 over the "IDML can't represent holes" conclusion, then re-enabled
// 2026-09-03 once that conclusion was disproven live (see waNormalizeCompoundWinding). MUST be
// called on a CLONE (see the export-selected call site), never the user's real node --
// outlineStroke()/flatten() are destructive, permanently replacing the original with a vector,
// and this pipeline (unlike processNode) walks the real node directly by default.
function outlineNodeTreeForAffinity(n, opts) {
  if (!n) return;
  // Real, confirmed bug found via a live diagnostic capture: "TrimBox_stroke" showed up in the
  // raster-fallback list, meaning this function was outlining the CropMarks/TrimBox print-registration
  // layers -- which walkFrameElement's own children loop is supposed to skip ENTIRELY via
  // isGuideOrMarkerNodeWA, matched by exact name. Renaming them (outlined.name = n.name + "_stroke",
  // below) broke that name match, so the renamed copy no longer got skipped -- it got walked and,
  // being a compound trim-border shape, rasterized to an unwanted, effectively-blank PNG on every
  // single frame. Skip these before doing anything else, matching the existing filter exactly.
  if (isGuideOrMarkerNodeWA(n.name)) return;
  if (n.type === "INSTANCE") {
    try { n = n.detachInstance(); } catch (eDetach) {}
  }
  // Outline Text RE-ENABLED (2026-09-03) -- figma.flatten([n]) turns a TEXT node into a VectorNode
  // whose glyph outlines are closed compound contours (outer + counter per glyph). It was removed
  // because Affinity's IDML importer seemingly couldn't represent a shape with a real hole -- but
  // that test used multiple <PathPointArray> under ONE <GeometryPathType> (invalid IDML Affinity
  // concatenates). The correct structure (multiple <GeometryPathType> under one <PathGeometry>,
  // counters wound opposite -- see waNormalizeCompoundWinding) was verified live in Affinity 3.2.3
  // with clean holes, "B"-style double counters, and a 3-level bullseye. flatten() is used instead
  // of outlineStroke() here because outlineStroke on a TextNode is confirmed unreliable per real
  // developer reports. MUST run on the disposable clone (see the export-selected call site):
  // flatten consumes the node it is given.
  if (opts.outlineText && n.type === "TEXT") {
    try {
      if (typeof figma !== "undefined" && typeof figma.flatten === "function") {
        var textNameBeforeFlatten = n.name; // flatten() consumes n -- read the name first
        var flattenedText = figma.flatten([n]);
        if (flattenedText) {
          flattenedText.name = textNameBeforeFlatten + "_outline";
          return; // flattened vector replaces n; no children to recurse into
        }
      }
    } catch (eFlatten) {
      // Fall through and leave this text as live editable text rather than abort the export.
    }
  }
  if ("children" in n) {
    var children = n.children.slice();
    for (var ci = 0; ci < children.length; ci++) {
      outlineNodeTreeForAffinity(children[ci], opts);
    }
  }
  var outlineableStrokeTypes = ["RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "LINE", "BOOLEAN_OPERATION"];
  // Skip MASK nodes: their stroke is never painted and the outlined copy would inherit isMask
  // and clip the content above it down to the stroke ring (see detachAndOutline for the Illustrator path).
  if (opts.outlineStrokes && !n.isMask && outlineableStrokeTypes.indexOf(n.type) !== -1 &&
      "strokes" in n && n.strokes && n.strokes.length > 0) {
    try {
      if (typeof n.outlineStroke === "function") {
        var outlined = n.outlineStroke();
        if (outlined) {
          if (n.parent) {
            try {
              var index = n.parent.children.indexOf(n);
              if (index !== -1) n.parent.insertChild(index + 1, outlined);
              else if (outlined.parent !== n.parent) n.parent.appendChild(outlined);
            } catch (eInsert) {
              if (outlined.parent !== n.parent) n.parent.appendChild(outlined);
            }
            // Deliberately NOT restoring outlined.x/y to n's own old x/y here (unlike the
            // Illustrator path's detachAndOutline, which does, for its own AutoLayout-constraint
            // reasons). CONFIRMED as a real, visible bug when copied blindly: outlineStroke()
            // turns a thin stroke into a FILLED band that extends beyond the original path's own
            // bounding box (by roughly the stroke weight, more with round joins/caps), so the
            // outlined result's own natural bounding-box top-left is NOT the same point as n's
            // old x/y -- forcing it there shifts the visible shape by (roughly) half the stroke
            // weight. outlineStroke() already returns a node correctly positioned to match the
            // original's real on-canvas appearance (that's the whole point of the operation); let
            // it keep whatever position it naturally comes with.
          }
          outlined.name = n.name + "_stroke";
          n.strokes = [];
          if (!n.fills || n.fills.length === 0) n.visible = false;
        }
      }
    } catch (eOutline) {}
  }
}

// Walks one Figma node into a plain-JS element tree for the Affinity/IDML export path -- see
// the module header comment above for what this replaces and why. `pageOrigin` is the top-level
// frame's own absolute translation (bounds below are page-relative, matching the frame's own
// local 0,0 origin). `fontMap` is a plain object used as a set of "family-style" keys seen
// across the whole export (currently unused downstream but kept for parity with the source and
// future font-manifest use).
async function walkFrameElement(node, pageOrigin, fontMap, pageScale) {
  if (!node.visible) return null;

  // Custom Width (Size Mode -> Fixed, code.js's own computeFrameScale) used to be silently
  // ignored here -- every Affinity/IDML export always came out at native Figma px regardless of
  // what the user picked in the panel, a real confirmed bug (see CHANGELOG.md). pageScale is the
  // SAME per-frame scale factor the Illustrator/SVG path already applies (frameScaleFactor).
  // Folding it into scaleX/scaleY below reuses this function's own existing per-node scale
  // handling instead of threading a second scale value through every call site separately --
  // extractTextDataWA already multiplies fontSize/lineHeight/letterSpacing/paragraphSpacing/
  // strokeWeightPt by whatever scaleX/scaleY it's given, so that path needs no change at all.
  // NOTE: named pgScale, not ps -- this function already uses "ps" as a local parameter name for
  // an individual parsed-subpath object inside the multiSubpaths .map()/.some() callbacks further
  // down (real shadowing risk found and avoided while wiring this in: a same-named "ps" here would
  // have silently multiplied coordinates by a subpath OBJECT instead of the scale number inside
  // those callbacks).
  var pgScale = (typeof pageScale === "number" && pageScale > 0) ? pageScale : 1;

  var scaleX = pgScale, scaleY = pgScale;
  if ("absoluteTransform" in node) {
    var mScale = node.absoluteTransform;
    scaleX = Math.sqrt(mScale[0][0] * mScale[0][0] + mScale[1][0] * mScale[1][0]) * pgScale;
    scaleY = Math.sqrt(mScale[0][1] * mScale[0][1] + mScale[1][1] * mScale[1][1]) * pgScale;
  }

  var bounds = {
    x: (node.absoluteTransform[0][2] - pageOrigin.x) * pgScale,
    y: (node.absoluteTransform[1][2] - pageOrigin.y) * pgScale,
    w: node.width * scaleX,
    h: node.height * scaleY
  };
  var rotation = (Math.atan2(node.absoluteTransform[1][0], node.absoluteTransform[0][0]) * 180) / Math.PI;

  // Determinant check (not just rotation angle) also catches a pure mirror/flip, which can leave
  // an identity-looking rotation angle but still needs the rasterize-and-bake treatment below --
  // ported verbatim from scene-walker.ts's own confirmed real bug (a rotated banner rect landing
  // off-page with zero rotation applied when only the angle was checked).
  // Rotation and flip are tracked SEPARATELY. A pure rotation is representable natively -- IDML's
  // ItemTransform carries a real rotation matrix, which this exporter already relies on for text
  // frames -- so a rotated rectangle/ellipse can stay live vector geometry instead of being baked.
  // A mirror/flip (negative determinant) cannot be written as a cos/-sin/sin/cos matrix, so that
  // still rasterizes. Previously both were lumped together and ANY rotated rect/ellipse became a
  // PNG, which also meant a rotated shape's drop shadow silently lost its editability.
  var hasFlip = false;
  var hasRotationOrFlip = false;
  if ("absoluteTransform" in node) {
    var mDet = node.absoluteTransform;
    var det = mDet[0][0] * mDet[1][1] - mDet[0][1] * mDet[1][0];
    hasFlip = det < 0;
    hasRotationOrFlip = hasFlip || Math.abs(rotation) > 0.05;
  }

  var opacity = ("opacity" in node) ? node.opacity : 1;
  var blendMode = ("blendMode" in node) ? String(node.blendMode) : "NORMAL";

  var element = {
    type: "rect",
    id: node.id,
    name: node.name,
    bounds: bounds,
    rotation: rotation,
    opacity: opacity,
    blendMode: blendMode,
    fills: await waExtractFills(node),
    strokes: await waExtractStrokes(node, scaleX),
    // Figma's stroke-alignment (CENTER/INSIDE/OUTSIDE) was never read anywhere in this pipeline --
    // IDML always defaulted to centered, silently mis-sizing/mis-positioning any shape using
    // Figma's other two options (confirmed live: Affinity's own StrokeAlignment attribute is
    // honored exactly, geometrically verified via a real PNG export at all three values -- this
    // was purely a missing read on our side, not an Affinity import gap).
    strokeAlign: ("strokeAlign" in node) ? node.strokeAlign : "CENTER",
    clipContent: ("clipsContent" in node) ? !!node.clipsContent : false,
    cornerRadius: ("cornerRadius" in node) ? (typeof node.cornerRadius === "symbol" ? "mixed" : node.cornerRadius * scaleX) : 0 /* scaleX already includes pgScale */
  };

  var nodeHasMask = waHasMask(node);
  var hasMixedBorders = ("strokeWeight" in node && typeof node.strokeWeight === "symbol");
  var hasCornerRadius = ("cornerRadius" in node) && (node.cornerRadius !== 0 || typeof node.cornerRadius === "symbol");

  // Drop/inner shadows ride along as real data and become live, editable Affinity layer effects
  // (ui.html emits them as DropShadowSetting/InnerShadowSetting). Every other visible Figma effect
  // has no IDML representation, so the node is baked to pixels below instead of losing the effect
  // silently. See AFFINITY_LIVE_EFFECT_TYPES at the top of this file for the live-verified basis.
  element.effects = extractEffectsWA(node, scaleX, scaleY);
  var forceRasterForEffects = hasUnmappableEffectWA(node);

  if (forceRasterForEffects) {
    // Whole-node bake, exactly like the masked-group case below: let Figma's own renderer produce
    // the correct pixels for a blur/noise/texture/glass/shader we cannot describe in IDML.
    // absoluteRenderBounds (not absoluteBoundingBox) is deliberate -- it already includes the
    // effect's own bleed, so a blur/glow isn't clipped at the shape's edge.
    try {
      rasterFallbackDebug.push({
        name: node.name, type: node.type + " (effect with no IDML equivalent -- rasterized)",
        vectorPathsCount: "n/a",
        paths: (node.effects || []).filter(function (e) { return e && e.visible !== false; })
          .map(function (e) { return String(e.type); })
      });
    } catch (eDbgFx) {}
    try {
      var pngBytesFx = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 4 } });
      element.type = "image";
      if (node.absoluteRenderBounds) {
        element.bounds = {
          x: (node.absoluteRenderBounds.x - pageOrigin.x) * pgScale,
          y: (node.absoluteRenderBounds.y - pageOrigin.y) * pgScale,
          w: node.absoluteRenderBounds.width * pgScale,
          h: node.absoluteRenderBounds.height * pgScale
        };
      }
      element.image = { buffer: toBase64(pngBytesFx), format: "png" };
    } catch (eRasterFx) {
      // Leave the element as its plain rect fallback rather than aborting the frame -- same
      // deliberate per-node isolation as every other try/catch in this walker.
    }
  } else if (node.type === "TEXT") {
    element.type = "text";
    try {
      element.textData = await extractTextDataWA(node, scaleX, scaleY);
    } catch (eText) {
      element.textData = null;
    }
  // REVERTED (2026-08-28): these three conditions briefly used `hasFlip` instead of
  // `hasRotationOrFlip`, so a rotated rectangle/ellipse stayed live vector geometry (with its
  // rotation carried in the IDML ItemTransform) rather than being rasterized. That part worked --
  // rotated shapes kept editable geometry AND live drop shadows, verified at 0/+30/-25 degrees --
  // but it also changed which nodes take the vector path through the rest of this walker, and a
  // real 16-page deck came back with 35 of ~115 vector paths on one page missing and a decorative
  // star pattern rendering as tangled fragments. An export taken BEFORE any of today's changes
  // renders that same page perfectly, so this is a genuine regression, not a pre-existing fault
  // (an earlier claim that it was pre-existing was based on a weak point-count heuristic and was
  // wrong). The root cause of the dropped paths was not identified, so rather than ship a deck that
  // renders incorrectly, rotated rect/ellipse go back to rasterizing exactly as they always did.
  // Everything else from today stands. Re-enabling this needs the dropped-path cause found first;
  // idmlRotationParts/`rot` in ui.html and idmlElementAabb are left in place (inert for shapes now,
  // both still correct) so it can be switched back on cheaply once that is understood.
  } else if (node.type === "RECTANGLE" && !hasCornerRadius && !hasRotationOrFlip) {
    element.type = "rect";
  } else if (node.type === "ELLIPSE" && !hasRotationOrFlip) {
    element.type = "ellipse";
  } else if (nodeHasMask || hasMixedBorders || (node.type === "RECTANGLE" && hasCornerRadius) ||
             node.type === "STAR" || node.type === "POLYGON" || node.type === "BOOLEAN_OPERATION" ||
             node.type === "VECTOR" || node.type === "LINE" ||
             ((node.type === "RECTANGLE" || node.type === "ELLIPSE") && hasRotationOrFlip)) {
    // Real native IDML vector geometry attempted first (single-subpath VECTOR/LINE/STAR/POLYGON
    // parseSimpleSvgPath can fully understand) -- this is the single highest-value part of this
    // whole port: it's what makes the "giant bbox rectangle" bug structurally impossible for real
    // vector content, instead of only working around it with the 35%-page-area skip heuristic.
    var usedNativeGeometry = false;
    // Gather every real subpath fragment first, across ALL vectorPaths[] entries AND splitting
    // each entry's own data on internal M/m boundaries (see splitSvgPathIntoSubpaths's comment --
    // vectorPaths.length alone is not a reliable subpath count). Each fragment carries its
    // entry's windingRule, because the compound branch below must PRESERVE nonzero winding
    // verbatim but convert even-odd sources (see the compound branch's comment for the real
    // glyph failure mode that proves this). allFragments.length === 1 is the genuinely-simple
    // case; > 1 is the branching/multi-subpath case; the array is empty only if vectorPaths
    // itself is missing/empty, same as before.
    var allFragments = [];
    if ((node.type === "VECTOR" || node.type === "LINE" || node.type === "STAR" || node.type === "POLYGON") &&
        "vectorPaths" in node && Array.isArray(node.vectorPaths)) {
      for (var vpK = 0; vpK < node.vectorPaths.length; vpK++) {
        var fragRule = node.vectorPaths[vpK].windingRule; // "NONZERO" | "EVENODD" | undefined
        var frags = splitSvgPathIntoSubpaths(node.vectorPaths[vpK].data);
        for (var fk = 0; fk < frags.length; fk++) allFragments.push({ d: frags[fk], rule: fragRule });
      }
    }
    // A Figma LineNode does NOT expose `vectorPaths` at all -- that property lives on VectorNode,
    // while LINE only gets GeometryMixin (fills/strokes/strokeCap/fillGeometry/strokeGeometry).
    // The loop above therefore found nothing for every plain line, allFragments stayed empty, and
    // the node fell straight through to the 4x PNG raster fallback below: a simple frame of six
    // rules exported as six linked PNGs with zero editable geometry. Confirmed from three real
    // exports whose own bundled Affinity_Debug_RasterFallbacks.txt reported
    // "vectorPaths.length=n/a, real subpath fragments=0" for every LINE node.
    //
    // A LINE's geometry is fully determined WITHOUT vectorPaths: Figma keeps LineNode.height at 0
    // and the segment always runs along the local x-axis from (0,0) to (width,0), with any angle
    // carried in absoluteTransform rather than in local coordinates. So synthesize exactly that
    // path and hand it to the normal parse/transform pipeline below, which then treats it
    // identically to a single-subpath VECTOR (including strokeCap -> arrowheads at line ~1784,
    // which already reads node.strokeCap for the non-VECTOR case).
    //
    // Deliberately NOT using strokeGeometry/fillGeometry as the fallback here: strokeGeometry is
    // the OUTLINED stroke, i.e. a closed filled band. The synthesized centerline is still the
    // better representation even now that compound bands CAN be emitted (waNormalizeCompoundWinding):
    // a centerline keeps a real stroke weight (editable in Affinity's stroke panel) and real
    // arrowhead caps, where a baked band would be a plain filled shape with neither.
    if (allFragments.length === 0 && node.type === "LINE" &&
        typeof node.width === "number" && isFinite(node.width) && node.width > 0) {
      allFragments.push({ d: "M 0 0 L " + node.width + " 0", rule: "NONZERO" });
    }
    if (allFragments.length === 1) {
      var parsed = parseSimpleSvgPath(allFragments[0].d);
      if (parsed) {
        var transformed = transformPathPoints(parsed.points, node.absoluteTransform).map(function(p) {
          return {
            ax: (p.ax - pageOrigin.x) * pgScale, ay: (p.ay - pageOrigin.y) * pgScale,
            lx: (p.lx - pageOrigin.x) * pgScale, ly: (p.ly - pageOrigin.y) * pgScale,
            rx: (p.rx - pageOrigin.x) * pgScale, ry: (p.ry - pageOrigin.y) * pgScale
          };
        });
        element.type = "vectorpath";
        element.vectorGeometry = { points: transformed, closed: parsed.closed };
        usedNativeGeometry = true;
        // Per-endpoint stroke caps (arrowheads), only meaningful on an open path. A plain LINE
        // node can only report one uniform StrokeCap for both ends (confirmed: LineNode has no
        // per-endpoint API at all) -- Figma's own UI silently upgrades a Line to a VECTOR node
        // the moment you give its two ends different caps, which is why VECTOR is checked first
        // here. For VECTOR/STAR/POLYGON, the two real endpoints of a single open subpath are
        // exactly the vertices with only one connected segment, i.e. vectorNetwork.vertices[0]
        // and vertices[last] -- each carries its own strokeCap.
        if (!parsed.closed) {
          try {
            if (node.type === "VECTOR" && typeof node.vectorNetwork === "object" && node.vectorNetwork
                && Array.isArray(node.vectorNetwork.vertices) && node.vectorNetwork.vertices.length >= 2) {
              var verts = node.vectorNetwork.vertices;
              element.startCap = verts[0].strokeCap;
              element.endCap = verts[verts.length - 1].strokeCap;
            } else if (typeof node.strokeCap === "string") {
              element.startCap = node.strokeCap;
              element.endCap = node.strokeCap;
            }
          } catch (eCap) {}
        }
      }
    }
    // Real, confirmed case: a vector layer whose real Figma topology BRANCHES -- e.g. two or
    // more line segments sharing an endpoint, grouped as one vector layer (a diagram's depth
    // lines is the most common real case). Originally gated on node.vectorPaths.length > 1, but
    // a real diagnostic capture showed Figma can report vectorPaths.length === 1 with THREE
    // disconnected "M" moves INSIDE that one string -- so this runs off allFragments (computed
    // above via splitSvgPathIntoSubpaths, which splits on internal M/m boundaries regardless of
    // array length), which is what actually reflects real subpath count. Every individual
    // fragment is still a plain straight/curved line parseSimpleSvgPath already understands fine
    // on its own. Falls back to PNG below if ANY fragment contains a command parseSimpleSvgPath
    // can't handle (arcs, etc) -- never guess on a partial parse.
    //
    // THREE-way split (2026-09-03), after live Affinity round-trips proved the importer's real
    // rules (see waNormalizeCompoundWinding's comment for the full experiment matrix):
    // 1. ALL fragments CLOSED (outlined text glyphs, outlineStroke() bands, boolean results) --
    //    ONE compound IDML item: multiple <GeometryPathType> contours under one <PathGeometry>.
    //    NONZERO sources keep their contour directions verbatim (already correct under Affinity's
    //    nonzero fill); EVENODD sources get depth-based winding conversion -- see the branch
    //    body's WINDING POLICY note. This is the fix for the long-standing "compound shapes
    //    rasterize to PNG" limitation -- the earlier "impossible" verdict came from testing
    //    multiple <PathPointArray> under ONE <GeometryPathType>, an invalid structure Affinity
    //    concatenates into one path.
    // 2. ALL fragments OPEN with no fill (the original branching-diagram case) -- separate
    //    vector-path items per fragment, exactly as before. Confirmed live: multiple OPEN
    //    contours inside ONE filled item get connected by a fill wedge, so one-item emission is
    //    wrong for open strokes; separate items stay correct.
    // 3. ALL fragments OPEN with a real fill -- Figma fills open subpaths by implicit closing,
    //    so emit them as one compound item of implicitly-closed contours (fill renders exactly;
    //    a stroke would also trace the closing segment -- accepted, rare).
    // MIXED open+closed still falls through to the PNG rasterization below -- no confirmed real
    // case, and the wrong representation is worse than a correct raster.
    if (!usedNativeGeometry && allFragments.length > 1) {
      var multiParsed = [];
      var multiOk = true;
      for (var vpI = 0; vpI < allFragments.length; vpI++) {
        var parsedSub = parseSimpleSvgPath(allFragments[vpI].d);
        if (!parsedSub) { multiOk = false; break; }
        multiParsed.push(parsedSub);
      }
      if (multiOk && multiParsed.length > 0) {
        var hasRealFillForMulti = Array.isArray(element.fills) && element.fills.some(function(f) {
          return f && (f.opacity == null || f.opacity > 0);
        });
        var closedCount = multiParsed.filter(function(ps) { return ps.closed; }).length;
        var allClosed = closedCount === multiParsed.length;
        var anyClosed = closedCount > 0;
        var waToPageSpace = function(ps, forceClosed) {
          var t = transformPathPoints(ps.points, node.absoluteTransform).map(function(p) {
            return {
              ax: (p.ax - pageOrigin.x) * pgScale, ay: (p.ay - pageOrigin.y) * pgScale,
              lx: (p.lx - pageOrigin.x) * pgScale, ly: (p.ly - pageOrigin.y) * pgScale,
              rx: (p.rx - pageOrigin.x) * pgScale, ry: (p.ry - pageOrigin.y) * pgScale
            };
          });
          return { points: t, closed: forceClosed ? true : ps.closed };
        };
        if (allClosed || (hasRealFillForMulti && !anyClosed)) {
          // Cases 1 and 3: one compound item. Open fragments only participate when a fill is
          // present (implicit close, matching Figma's own rendering of open filled subpaths).
          //
          // WINDING POLICY (2026-09-03, revised same day after a real font exposed the flaw in
          // the first attempt -- read this before touching waNormalizeCompoundWinding):
          // Affinity fills compounds with the NONZERO rule (live-verified). Figma renders each
          // vectorPaths entry correctly with its OWN stated windingRule. Therefore:
          // - NONZERO source (every real flattened-text export tested): the contour directions
          //   AS GIVEN already render correctly under nonzero -- PRESERVE THEM VERBATIM. The
          //   first implementation depth-normalized everything and that visibly broke real
          //   fonts: many geometric fonts build glyphs from OVERLAPPING primitives (an "H" is
          //   left stem + right stem + crossbar, all wound the SAME direction so nonzero fills
          //   their union -- verified by inspecting the live imported compound: 46 contours,
          //   H's crossbar a 12.5x2.5pt contour between the two stems). Depth-normalization
          //   saw the crossbar's anchor INSIDE a stem, assumed "hole", and flipped it -- the
          //   crossbar then SUBTRACTED instead of added, leaving thin slivers across E/A/B/R/G/H.
          //   Containment alone cannot distinguish "hole nested inside a glyph" from "primitive
          //   overlapping its sibling" -- only the source's own winding rule can.
          // - EVENODD source: direction-blind even-odd nesting must be converted, because nonzero
          //   is direction-sensitive; depth parity is the conversion (correct for properly nested
          //   counters, which is what even-odd glyph sources contain).
          var anyEvenOddFragment = allFragments.some(function(f) { return f && f.rule === "EVENODD"; });
          var rawCompoundContours = multiParsed.map(function(ps) { return waToPageSpace(ps, hasRealFillForMulti); });
          var compoundContours = anyEvenOddFragment ? waNormalizeCompoundWinding(rawCompoundContours) : rawCompoundContours;
          element.type = "vectorpath";
          // New third vectorGeometry shape alongside points/closed (single subpath) and
          // multiSubpaths (separate open items) -- ui.html's walkElementToItem/buildVectorPathItem
          // emit ONE item with one <GeometryPathType> per contour. Arrowhead caps are not
          // attempted on a compound (no single start/end pair).
          element.vectorGeometry = { compound: compoundContours };
          usedNativeGeometry = true;
        } else if (!hasRealFillForMulti && !anyClosed) {
          // Case 2: the original branching-lines emission, byte-for-byte unchanged.
          var multiSubpaths = multiParsed.map(function(ps) { return waToPageSpace(ps, false); });
          element.type = "vectorpath";
          // Deliberately separate from the single-subpath `vectorGeometry.points/closed` shape
          // (kept 100% unchanged above) rather than unifying the two -- ui.html's walkElementToItem
          // checks multiSubpaths first and emits one real vector-path item per subpath; every
          // existing single-subpath consumer is untouched. Per-vertex arrowhead caps are not
          // attempted here (ambiguous across independent subpaths) -- a known, narrow, documented
          // gap for this specific branching case only.
          element.vectorGeometry = { multiSubpaths: multiSubpaths };
          usedNativeGeometry = true;
        } else if (anyClosed) {
          // Case 4 (MIXED open+closed): a single vector layer carrying both filled closed contours
          // and open stroked lines -- the real case is a landscape illustration whose mountain
          // silhouette (filled peaks) and ridge/contour lines (open polylines) live in ONE vector
          // node (a real export: "Vector", 1000 subpath fragments, mixed). Previously rasterized
          // to a 4x PNG because the all-closed/all-open split couldn't represent it. Closed
          // contours become ONE compound item (fill + stroke); open contours become separate
          // stroke-only items (they are lines, so no fill -- an open contour would otherwise be
          // implicitly filled by Affinity and draw a wedge, the same failure test F proved). When
          // the node has no stroke at all, open fragments are dropped (they render nothing in a
          // fill-only vector, matching Figma).
          var hasRealStrokeForMulti = Array.isArray(element.strokes) && element.strokes.some(function(s) {
            return s && (s.opacity == null || s.opacity > 0);
          });
          var closedParsed = multiParsed.filter(function(ps) { return ps.closed; });
          var openParsed = multiParsed.filter(function(ps) { return !ps.closed; });
          var closedPage = closedParsed.map(function(ps) { return waToPageSpace(ps, false); });
          var anyEvenOddMixed = allFragments.some(function(f) { return f && f.rule === "EVENODD"; });
          var mixedCompound = anyEvenOddMixed ? waNormalizeCompoundWinding(closedPage) : closedPage;
          element.type = "vectorpath";
          element.vectorGeometry = {
            compound: mixedCompound,
            openSubpaths: hasRealStrokeForMulti ? openParsed.map(function(ps) { return waToPageSpace(ps, false); }) : []
          };
          usedNativeGeometry = true;
        }
        // Any remaining unhandled case (e.g. arcs that parseSimpleSvgPath returned null for, caught
        // by multiOk=false above) still falls through to the raster below, which renders correctly.
        // Recorded in rasterFallbackDebug so a future real case is diagnosable from the export.
      }
    }
    if (!usedNativeGeometry) {
      // Diagnostic only (see rasterFallbackDebug, top of file): records exactly why native vector
      // geometry wasn't used for this node -- vectorPaths.length and each subpath's raw data --
      // so a real "why did this become a PNG" report can be answered from the export itself
      // instead of guessing blind. Never allowed to affect the actual export.
      try {
        rasterFallbackDebug.push({
          name: node.name, type: node.type,
          vectorPathsCount: "vectorPaths.length=" + (Array.isArray(node.vectorPaths) ? node.vectorPaths.length : "n/a") +
            ", real subpath fragments=" + allFragments.length,
          paths: allFragments.map(function(f) { return String(f && f.d ? f.d : f).slice(0, 300); })
        });
      } catch (eDebugCollect) {}
      try {
        var pngBytes = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 4 } });
        element.type = "image";
        if (node.absoluteRenderBounds) {
          element.bounds = {
            x: (node.absoluteRenderBounds.x - pageOrigin.x) * pgScale,
            y: (node.absoluteRenderBounds.y - pageOrigin.y) * pgScale,
            w: node.absoluteRenderBounds.width * pgScale,
            h: node.absoluteRenderBounds.height * pgScale
          };
        }
        element.image = { buffer: toBase64(pngBytes), format: "png" };
      } catch (errRaster) {
        // Leave element as its plain rect/no-fill fallback rather than throw and abort the whole
        // frame -- this codebase has near-zero error isolation elsewhere (see
        // areatext-linebreak-rootcause memory note), so every per-node try/catch here is
        // deliberate, not incidental.
      }
    }
  } else if (node.type === "FRAME" || node.type === "GROUP" || node.type === "COMPONENT" || node.type === "INSTANCE") {
    var childrenNodes = node.children;
    var hasMaskedChild = false;
    for (var hi = 0; hi < childrenNodes.length; hi++) {
      if ("isMask" in childrenNodes[hi] && childrenNodes[hi].isMask) { hasMaskedChild = true; break; }
    }
    var flattenedAsMask = false;
    if (hasMaskedChild) {
      // No native "clip one path to another arbitrary path" IDML primitive exists to reproduce
      // Figma's "use as mask" clipping precisely -- flatten the WHOLE container to a rasterized
      // PNG instead (adapted from the source's PDF-flatten fallback), same "let Figma's own
      // renderer bake the correct pixels" technique used for the vector fallback above.
      try { rasterFallbackDebug.push({ name: node.name, type: node.type + " (masked group, flattened whole container)", vectorPathsCount: "n/a", paths: [] }); } catch (eDebugCollect2) {}
      try {
        var pngBytesM = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 4 } });
        element.type = "image";
        if (node.absoluteRenderBounds) {
          element.bounds = {
            x: (node.absoluteRenderBounds.x - pageOrigin.x) * pgScale,
            y: (node.absoluteRenderBounds.y - pageOrigin.y) * pgScale,
            w: node.absoluteRenderBounds.width * pgScale,
            h: node.absoluteRenderBounds.height * pgScale
          };
        }
        element.image = { buffer: toBase64(pngBytesM), format: "png" };
        flattenedAsMask = true;
      } catch (errMask) {
        // Falls through to the unclipped per-child walk below (unclipped, but not silently empty).
      }
    }
    if (!flattenedAsMask) {
      element.type = (node.type === "FRAME") ? "rect" : "group";
      var childrenElements = [];
      for (var ci2 = 0; ci2 < childrenNodes.length; ci2++) {
        var child = childrenNodes[ci2];
        if (isGuideOrMarkerNodeWA(child.name)) continue;
        var childEl = null;
        try { childEl = await walkFrameElement(child, pageOrigin, fontMap, pgScale); }
        catch (eChild) { childEl = null; }
        if (childEl) childrenElements.push(childEl);
      }
      element.children = childrenElements;
    }
  }

  // Real Affinity Publisher dpi-inflation bug (ported comment from scene-walker.ts): a linked
  // image placed in a very thin (<15pt) frame makes Affinity's IDML importer inflate the WHOLE
  // document's internal dpi, scaling every text run's rendered size. When the fill is ONLY a
  // gradient (no real photographic IMAGE paint) and the frame is this thin, skip rasterizing and
  // fall through to native rect/ellipse geometry instead -- it was never going to render as a
  // true gradient anyway (flat-fill simplification above), so nothing further is lost, and this
  // plugin's OWN separate resizeImageToNative1to1/makeDpiPinPng fix (ui.html) still applies as a
  // second layer of defense for any real photographic image that can't avoid this the same way.
  var hasImageFillWA = element.type !== "vectorpath" && !forceRasterForEffects && waHasImageOrGradientFill(node);
  var hasRealImagePaint = waHasRealImagePaint(node);
  var isThinFrameForImageBug = Math.min(bounds.w, bounds.h) < 15;
  if (hasImageFillWA && !hasRealImagePaint && isThinFrameForImageBug &&
      (node.type === "RECTANGLE" || node.type === "ELLIPSE") && !hasCornerRadius && !hasRotationOrFlip) {
    hasImageFillWA = false;
  }

  if (hasImageFillWA && node.type !== "FRAME" && node.type !== "GROUP" && node.type !== "COMPONENT" &&
      node.type !== "INSTANCE" && !nodeHasMask && !hasMixedBorders) {
    try {
      var pngBytes2 = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 4 } });
      element.type = "image";
      if (node.absoluteRenderBounds) {
        element.bounds = {
          x: (node.absoluteRenderBounds.x - pageOrigin.x) * pgScale,
          y: (node.absoluteRenderBounds.y - pageOrigin.y) * pgScale,
          w: node.absoluteRenderBounds.width * pgScale,
          h: node.absoluteRenderBounds.height * pgScale
        };
      }
      element.image = { buffer: toBase64(pngBytes2), format: "png" };
    } catch (errImg) {
      try {
        var imageFill = await waExtractImageFill(node);
        if (imageFill) {
          element.type = "image";
          element.image = { buffer: toBase64(imageFill.buffer), format: imageFill.format };
        }
      } catch (eFallback) {}
    }
  } else if (hasImageFillWA) {
    // Frames/groups with an image fill: raw-bytes fallback (exporting them as PNG would also
    // rasterize their children text, which the FRAME/GROUP branch above already handles properly
    // via native per-child recursion when there's no mask involved).
    try {
      var imageFill2 = await waExtractImageFill(node);
      if (imageFill2) {
        element.type = "image";
        element.image = { buffer: toBase64(imageFill2.buffer), format: imageFill2.format };
      }
    } catch (eFallback2) {}
  }

  // Any element that ended up as a raster (an unsupported effect above, a masked group, an image
  // fill, or a vector the parser couldn't handle) already has its shadows baked into those pixels
  // by Figma's own renderer -- emitting them AGAIN as live IDML effects would visibly double them.
  if (element.type === "image") element.effects = [];

  return element;
}

async function processNode(node, frameIndex, config) {
  var frameAbs = node.absoluteBoundingBox;
  var maskClipIdx = 0;

  // Unconditionally clone the node so we can safely mutate it (rename text layers)
  // without creating unexpected UNDO history in the user's active document.
  var exportNode = node.clone();
  var isCloned = true;

  // Move to the temporary backstage page if provided, to prevent "flashing" on the user's canvas.
  if (config.tempPage) {
    config.tempPage.appendChild(exportNode);
    // Maintain absolute position relative to original for metadata consistency
    exportNode.x = node.x;
    exportNode.y = node.y;
  }

  // Guarantee 100% unique names for text and raster layers so SVG ids never clash
  // and metadata/images map perfectly to the correct object in Illustrator.
  var rasterMapping = [];
  var rCounter = 0;
  var liveFxNodes = [];
  if (config.liveEffects) {
    // A layer inside an instance cannot be wrapped in a group, so flatten instances on the disposable clone.
    var detachAll = function(n) {
      if (n.type === "INSTANCE") { try { n = n.detachInstance(); } catch (eDt) {} }
      if ("children" in n) n.children.slice().forEach(detachAll);
    };
    exportNode.children && exportNode.children.slice().forEach(detachAll);
  }
  function prepareNamesSync(orig, clone) {
    if (config && config.stripHidden && orig.visible === false) return;
    if (config.liveEffects && orig !== node && orig.visible !== false) {
      var fxList = liveFxSpec(orig);
      if (fxList) liveFxNodes.push({ clone: clone, list: fxList });
    }
    if (orig.type === "TEXT" && clone.type === "TEXT") {
      var base = orig.name.replace(/[^a-zA-Z0-9_$]/g, "_");
      clone.name = "TID_" + orig.id.replace(/:/g, "_") + "__" + base;
    } else if (shouldRasterize(orig)) {
      var rId = "RID_" + (rCounter++);
      clone.name = rId;
      rasterMapping.push({ origNode: orig, svgId: rId });
      return; 
    }
    if ("children" in orig && "children" in clone && orig.children.length === clone.children.length) {
      for (var i = 0; i < orig.children.length; i++) {
        if (clone.children[i]) prepareNamesSync(orig.children[i], clone.children[i]);
      }
    }
  }
  prepareNamesSync(node, exportNode);

  // Wrap each live-effect layer in a tagged group (deepest first) and strip its effects, so the SVG carries
  // clean geometry and the JSX can find the group again by name.
  var liveFx = [], liveFxClips = [];
  for (var lf = liveFxNodes.length - 1; lf >= 0; lf--) {
    try {
      var fxNode = liveFxNodes[lf].clone;
      if (!fxNode.parent || fxNode.parent.type === "BOOLEAN_OPERATION") continue;
      var fxList = liveFxNodes[lf].list;
      var isInner = function(it) { return it.t === "inner"; };
      if ((fxNode.type === "FRAME" || fxNode.type === "COMPONENT") && fxList.some(isInner)) {
        var bgKey = "FXE_" + (LIVE_FX_SEQ++);
        var bgGroup = figma.group([moveInnerShadowToBackground(fxNode)], fxNode, 0);
        bgGroup.name = bgKey;
        liveFx.push({ k: bgKey, list: fxList.filter(isInner) });
        // Drop shadow and blur still belong to the whole frame; they are applied after the background's.
        fxList = fxList.filter(function(it) { return !isInner(it); });
        fxNode.effects = [];
        if (!fxList.length) continue;
      }
      var fxKey = "FXE_" + (LIVE_FX_SEQ++);
      var fxClip = null;
      for (var up = fxNode.parent; up && up !== exportNode; up = up.parent) {
        if ((up.type === "FRAME" || up.type === "COMPONENT") && up.clipsContent) { fxClip = up; break; }
      }
      var fxGroup = figma.group([fxNode], fxNode.parent, fxNode.parent.children.indexOf(fxNode));
      fxGroup.name = fxKey;
      fxNode.effects = [];
      // Blend mode and opacity belong to the layer WITH its effects. Left on the inner shape, the effect group
      // isolates them (multiply is lost, and the shadow shows through a half-transparent layer).
      try {
        if ("blendMode" in fxNode && fxNode.blendMode !== "NORMAL" && fxNode.blendMode !== "PASS_THROUGH") {
          fxGroup.blendMode = fxNode.blendMode; fxNode.blendMode = "NORMAL";
        }
        if ("opacity" in fxNode && fxNode.opacity < 0.999) { fxGroup.opacity = fxNode.opacity; fxNode.opacity = 1; }
      } catch (eMv) {}
      // Figma's SVG drops a frame's clip when nothing overflows -- which, with the effects stripped, is the usual
      // case. Remember the clipping frame so the shadow stays inside it (test FX 46).
      if (fxClip) {
        try {
          var clipGroup = figma.group([fxGroup], fxGroup.parent, fxGroup.parent.children.indexOf(fxGroup));
          clipGroup.name = "FXC_" + fxKey.slice(4);
          var ct = fxClip.absoluteTransform, org = exportNode.absoluteBoundingBox;
          liveFxClips.push({ id: clipGroup.name, w: fxClip.width, h: fxClip.height,
            r: typeof fxClip.cornerRadius === "number" ? fxClip.cornerRadius : 0,
            m: [ct[0][0], ct[1][0], ct[0][1], ct[1][1], ct[0][2] - org.x, ct[1][2] - org.y] });
        } catch (eCl) {}
      }
      liveFx.push({ k: fxKey, list: fxList });
    } catch (eFx) {
      rasterFallbackDebug.push("live effects: could not prepare a layer: " + (eFx && eFx.message));
    }
  }

  if (config.outlineStrokes) {
    function detachAndOutline(n) {
      // A layer that will be replaced by an image keeps its stroke: its PNG already contains it. Outlining it
      // left the picture buried behind the background and a bare stroke on top (test FX 50).
      if (/^RID_\d+$/.test(n.name)) return n;
      if (n.type === "INSTANCE") {
        try { n = n.detachInstance(); } catch(e) {}
      }
      
      if ("children" in n) {
        var children = n.children.slice();
        for (var i = 0; i < children.length; i++) {
          detachAndOutline(children[i]);
        }
      }

      var outlineableTypes = ["RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "LINE", "BOOLEAN_OPERATION"];
      if (outlineableTypes.indexOf(n.type) !== -1) {
        // A MASK node's own stroke is never painted by Figma -- only its fill/shape clips the
        // siblings above it. outlineStroke() returns a new sibling that inherits isMask, so the
        // 1px stroke ring became a SECOND mask and clipped the photo above it down to a hairline
        // (OT Brochure page 14: portrait vanished, only the chamfer outline remained). Leave masks alone.
        if (!n.isMask && "strokes" in n && n.strokes && n.strokes.length > 0) {
          try {
            if (typeof n.outlineStroke === "function") {
              // Where the outline belongs = the node's transform plus the stroke's own offset. outlineStroke()
              // cannot be trusted for this: for a node inside a GROUP it returns only the offset (the node's
              // position is lost), and overwriting it with the node x/y moved centre/outside strokes by up to the
              // stroke width. So measure the offset on a copy sitting at 0,0 and compose it.
              var outlinedAt = null;
              try {
                var probe = n.clone();
                if (config.tempPage) config.tempPage.appendChild(probe);
                probe.relativeTransform = [[1, 0, 0], [0, 1, 0]];
                var probeOut = probe.outlineStroke();
                if (probeOut) {
                  var o2 = probeOut.relativeTransform, m = n.relativeTransform;
                  outlinedAt = [
                    [m[0][0] * o2[0][0] + m[0][1] * o2[1][0], m[0][0] * o2[0][1] + m[0][1] * o2[1][1], m[0][0] * o2[0][2] + m[0][1] * o2[1][2] + m[0][2]],
                    [m[1][0] * o2[0][0] + m[1][1] * o2[1][0], m[1][0] * o2[0][1] + m[1][1] * o2[1][1], m[1][0] * o2[0][2] + m[1][1] * o2[1][2] + m[1][2]]
                  ];
                  probeOut.remove();
                }
                probe.remove();
              } catch (ePr) {}
              var outlined = n.outlineStroke();
              
              if (outlined) {
                // Determine original node's true index perfectly in the layer stack
                if (n.parent) {
                  try {
                    var index = n.parent.children.indexOf(n);
                    if (index !== -1) {
                      n.parent.insertChild(index + 1, outlined);
                    } else if (outlined.parent !== n.parent) {
                      n.parent.appendChild(outlined);
                    }
                  } catch(e) {
                    if (outlined.parent !== n.parent) n.parent.appendChild(outlined);
                  }
                  
                  // Inherit AutoLayout sizing constraints (Fill Container, etc.)
                  try { if ("layoutAlign" in n) outlined.layoutAlign = n.layoutAlign; } catch(e){}
                  try { if ("layoutGrow" in n) outlined.layoutGrow = n.layoutGrow; } catch(e){}

                  if (outlinedAt) { try { outlined.relativeTransform = outlinedAt; } catch(e){} }
                }
                
                // Inherit name for SVG parsing algorithms
                outlined.name = n.name + "_stroke";

                // Neutralize the original stroke so it doesn't double-layer
                n.strokes = [];
                if (!n.fills || n.fills.length === 0) {
                  n.visible = false; // AutoLayout will natively collapse it
                }
              }
            }
          } catch(e) {}
        }
      }
      return n;
    }
    
    exportNode = detachAndOutline(exportNode);
  }

  // Outline Text (Illustrator only -- the checkbox is hidden for Affinity, and ui.html forces the
  // flag false for that target anyway). Figma's own exporter turns every glyph into true vector
  // outlines here, counters included, which is exactly what the "deliver it as-is, no editing
  // needed" case wants. It is deliberately OFF by default and mutually exclusive in spirit with the
  // rest of this pipeline: the JSX step reconstructs real, editable Illustrator TextFrames from
  // Figma's text metadata (mergeTextFrames), and that only works against live <text> elements --
  // an outlined SVG has none, so ticking this trades editable text for locked vector artwork.
  var svgBytes = await exportNode.exportAsync({
    format: "SVG",
    svgOutlineText: !!config.outlineText,
    svgIdAttribute: true,
    svgSimplifyStroke: false,
  });
  
  var svgString = bytesToString(svgBytes);
  var rawSvgString = svgString;
  for (var fc2 = 0; fc2 < liveFxClips.length; fc2++) {
    var cl = liveFxClips[fc2], cid = "fxclip_" + cl.id;
    var tagRe = new RegExp('<g id="' + cl.id + '"');
    if (!tagRe.test(svgString)) continue;
    svgString = svgString.replace(tagRe, '<g id="' + cl.id + '" clip-path="url(#' + cid + ')"')
      .replace(/<\/svg>\s*$/, '<defs><clipPath id="' + cid + '"><rect width="' + cl.w + '" height="' + cl.h + '" rx="' + cl.r +
        '" transform="matrix(' + cl.m.join(" ") + ')"/></clipPath></defs>\n</svg>\n');
  }
  
  // Extract metadata for JSX (no longer injected into SVG)
  // The text nodes measured below live on exportNode (a clone, moved to a backstage page), so the
  // frame origin they are measured against MUST be the clone's own absolute origin -- not the
  // original node's. When the frame sits inside Sections/other frames (deep nesting) its original
  // absolute position is large (e.g. x=2043, y=-2432) while the clone sits at local x/y on the
  // temp page, so subtracting the original's origin shifted every text box thousands of points
  // (headlines/body landing off-artboard, page numbers jumping to the left margin). For a
  // top-level frame the two origins coincide, which is why this only showed up with nested layers.
  var metaFrameAbs = frameAbs;
  try { if (exportNode && exportNode.absoluteBoundingBox) metaFrameAbs = exportNode.absoluteBoundingBox; } catch (eMfa) {}
  var metaResult = await injectTextMetadata(svgString, exportNode, metaFrameAbs, frameIndex);
  svgString = metaResult.svgString;
  var textMetaList = metaResult.metaList;
  svgString = await applyAllTags(svgString, node);
  svgString = fixMissingFillNone(svgString);
  // Figma's SVG has one <tspan> per RENDERED line, i.e. it carries Figma's own soft-wrap result (the plugin API
  // never exposes it). Bake that line count as `nl` so the JSX can tell when Illustrator wraps a box to a different
  // number of lines and nudge the box width until it matches (fixAreaWrap).
  try {
    for (var nli = 0; nli < textMetaList.length; nli++) {
      var nlm = textMetaList[nli];
      if (!nlm || !nlm.k) continue;
      // Attribute order must not matter (this runs before later SVG rewrites), so match the id anywhere in the tag.
      // The id sits on the <text> for single-style text, but on a wrapping <g> (one <text> per style run) for text
      // with several styles, so accept either.
      // The meta key carries the frame prefix ("f22_TID_9_11"), but at this point the SVG ids do not yet (the panel
      // prefixes them later, per frame) -- strip it so the ids can match.
      // Ids of nodes inside component instances contain ";" / ":" which the key normalised to "_", so let each "_"
      // match any of those.
      var nlEsc = String(nlm.k).replace(/^f\d+_/, "").replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/_/g, '[_;:]');
      var nlHit = new RegExp('<text\\b[^>]*\\bid="' + nlEsc + '(?:__[^"]*)?"[^>]*>([\\s\\S]*?)</text>').exec(svgString);
      if (!nlHit) nlHit = new RegExp('<g\\b[^>]*\\bid="' + nlEsc + '(?:__[^"]*)?"[^>]*>([\\s\\S]*?)</g>').exec(svgString);   // multi-style: one <text> per run inside a <g>
      if (nlHit) {
        // Justified text is exported with ONE tspan PER WORD (same y for a whole line), so group tspans that share a
        // y into one line instead of counting tspans. Style runs are separate <text>s, so put all tspans into READING
        // order (y, then x) before matching them against the text.
        var nlSrc = String(nlm.chars || ""), nlPos = 0, nlEnds = [], nlOk = nlSrc.length > 0;
        var nlTs = nlHit[1].match(/<tspan\b[^>]*>[\s\S]*?<\/tspan>/g) || [];
        nlTs = nlTs.map(function (tg, ix) {
          var ym0 = /\by="([^"]+)"/.exec(tg), xm0 = /\bx="([^"]+)"/.exec(tg);
          return { tag: tg, ix: ix, y: ym0 ? Math.round(parseFloat(ym0[1]) * 2) / 2 : 0, x: xm0 ? parseFloat(xm0[1]) : 0 };
        }).sort(function (p, q) { return (p.y - q.y) || (p.x - q.x) || (p.ix - q.ix); });
        var nlLastY = null;
        try {
          for (var nlt = 0; nlt < nlTs.length && nlOk; nlt++) {
            var nlTag = nlTs[nlt].tag;
            var nlY = nlTs[nlt].y;
            var nlTxt = nlTag.replace(/^<tspan\b[^>]*>/, "").replace(/<\/tspan>$/, "")
              .replace(/&#x([0-9a-fA-F]+);/g, function (m0, h) { return String.fromCharCode(parseInt(h, 16)); })
              .replace(/&#(\d+);/g, function (m0, d) { return String.fromCharCode(parseInt(d, 10)); })
              .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
            if (nlSrc.substr(nlPos, nlTxt.length) !== nlTxt) { nlOk = false; break; }
            nlPos += nlTxt.length;
            var nlCh = nlSrc.charAt(nlPos);
            if (nlCh === "\n" || nlCh === "\r" || nlCh === " " || nlCh === " ") nlPos += 1;   // the hard break that ends this line
            if (nlY !== null && nlY === nlLastY && nlEnds.length > 0) nlEnds[nlEnds.length - 1] = nlPos;   // same line: extend it
            else nlEnds.push(nlPos);
            nlLastY = nlY;
          }
        } catch (eNle) { nlOk = false; }
        if (nlEnds.length > 0) nlm.nl = nlEnds.length;
        if (nlOk && nlEnds.length > 0) nlm.nle = nlEnds;
      }
    }
  } catch (eNl) {}
  // Illustrator's SVG import ignores `fill-opacity` on <text> (muted captions / dimmed numbers came
  // in at full strength) but honours `opacity`. Mirror the text fill-opacity onto `opacity` so the raw
  // import is already right before any JSX runs (the JSX re-applies the same value from meta.fo).
  svgString = svgString.replace(/<text\b[^>]*>/g, function (tag) {
    var fo = tag.match(/\bfill-opacity="([0-9.]+)"/);
    if (!fo || /\sopacity="/.test(tag)) return tag;
    var v = parseFloat(fo[1]);
    if (!(v >= 0 && v < 1)) return tag;
    // Replace (don't duplicate) so an Illustrator build that DOES honour fill-opacity can't dim twice.
    return tag.replace(/\bfill-opacity="[0-9.]+"/, 'opacity="' + fo[1] + '"');
  });
  svgString = stripClipPathFills(svgString);
  svgString = whitenAlphaMasks(svgString);

  if (isCloned) {
    exportNode.remove();
  }

  var imageFiles = [], rasterCount = 0;

  var maskNodes = []; // track {x,y,w,h,href} for mask conversion

  for (var ri = 0; ri < rasterMapping.length; ri++) {
    var rNode = rasterMapping[ri].origNode;
    var rSvgId = rasterMapping[ri].svgId;
    // For images, we want the absolute bounding box of the unclipped original
    var abs = rNode.absoluteBoundingBox;
    if (!abs || !frameAbs) continue;
    var x = abs.x - frameAbs.x;
    var y = abs.y - frameAbs.y;
    var w = abs.width;
    var h = abs.height;

    try {
      // Intelligent DPI Scaling based on requested output resolution
      var baseScale = (config.imageDpi || 300) / 72;
      var targetScale = baseScale * (config.frameScaleFactor || 1);
      targetScale = capRasterScale(rNode, targetScale);
      
      var pngBytes = null;
      // Frosted-glass (BACKGROUND_BLUR) nodes: bake WITH the pixels behind them so the PNG matches
      // Figma exactly. Falls through to the plain isolated export below if this can't be done.
      if (hasBackgroundBlur(rNode)) {
        try { pngBytes = await exportNodeWithBackdrop(rNode, node, frameAbs, targetScale, config.tempPage); } catch (eBd) { pngBytes = null; }
      }
      if (!pngBytes) {
        var exportTgt = rNode;
        var tempClone = null;
        try {
          // Clone the node to export it free of any parent group masks.
          // This guarantees we get the full unclipped image bounds in the PNG,
          // which perfectly matches the unclipped absoluteBoundingBox in SVG.
          tempClone = rNode.clone();
          if (config.tempPage) {
            config.tempPage.appendChild(tempClone);
          }
          exportTgt = tempClone;
        } catch (e) {
          // Fallback to original if cloning fails
        }

        pngBytes = await exportTgt.exportAsync({format:"PNG",constraint:{type:"SCALE",value:targetScale}});

        // The PNG also covers what spills outside the node (shadows, blur, outside strokes). Place it over
        // that larger area, or it gets squeezed into the node's own box.
        try {
          var rb = exportTgt.absoluteRenderBounds, bb = exportTgt.absoluteBoundingBox;
          if (rb && bb && (rb.x < bb.x - 0.5 || rb.y < bb.y - 0.5 ||
              rb.x + rb.width > bb.x + bb.width + 0.5 || rb.y + rb.height > bb.y + bb.height + 0.5)) {
            var x0 = Math.min(rb.x, bb.x), y0 = Math.min(rb.y, bb.y);
            w = Math.max(rb.x + rb.width, bb.x + bb.width) - x0;
            h = Math.max(rb.y + rb.height, bb.y + bb.height) - y0;
            x += x0 - bb.x;
            y += y0 - bb.y;
          }
        } catch (eRb) {}

        if (tempClone) {
          tempClone.remove();
        }
      }
      var pngBase64 = toBase64(pngBytes);
      var fileName = safeFileName(rNode.name, frameIndex*100+ri);
      var imgPath = "images/"+fileName;

      var before = svgString;
      var isRotatedOrFlipped = false;
      try {
        var rt = rNode.absoluteTransform;
        if (rt) isRotatedOrFlipped = Math.abs(rt[0][1]) > 0.001 || Math.abs(rt[1][0]) > 0.001 || rt[0][0] < 0 || rt[1][1] < 0;
      } catch (eRt) {}
      var result = spliceLinkedImage(svgString, rSvgId, x, y, w, h, imgPath, isRotatedOrFlipped);
      if (result !== null) {
        svgString = result;
        if (svgString !== before) {
          imageFiles.push({fileName:fileName,pngBase64:pngBase64});
          rasterCount++;
          // Record original coords for mask conversion
          maskNodes.push({x:x, y:y, w:w, h:h, href:imgPath});
        }
      } else if (rNode.parent && rNode.parent.name) {
        var imgTag = '<g id="'+rSvgId+'" transform="translate('+x+','+y+')">' +
          '<image x="0" y="0" width="'+w+'" height="'+h+
          '" preserveAspectRatio="none" xlink:href="'+imgPath+'"/></g>';
        var epid = escapeRegex(rNode.parent.name);
        var pgRe = new RegExp('<g\\b[^>]*\\bid="'+epid+'"[^>]*>');
        var pgMatch = svgString.match(pgRe);
        if (pgMatch) {
          svgString = svgString.replace(pgRe, pgMatch[0]+"\n"+imgTag);
          imageFiles.push({fileName:fileName,pngBase64:pngBase64}); rasterCount++;
        }
      }
    } catch(e) {}

    await new Promise(function(r){setTimeout(r,50);});
  }

  function getMaskShapeBounds(shapeStr) {
    if (!shapeStr) return null;
    var cxM = shapeStr.match(/\bcx="([^"]+)"/), cyM = shapeStr.match(/\bcy="([^"]+)"/), rM = shapeStr.match(/\br="([^"]+)"/);
    if (cxM && cyM && rM) {
      var cx = parseFloat(cxM[1]), cy = parseFloat(cyM[1]), r = parseFloat(rM[1]);
      if (r > 0) return { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r };
    }
    var cxE = shapeStr.match(/\bcx="([^"]+)"/), cyE = shapeStr.match(/\bcy="([^"]+)"/), rxE = shapeStr.match(/\brx="([^"]+)"/), ryE = shapeStr.match(/\bry="([^"]+)"/);
    if (cxE && cyE && rxE && ryE) {
      var cx = parseFloat(cxE[1]), cy = parseFloat(cyE[1]), rx = parseFloat(rxE[1]), ry = parseFloat(ryE[1]);
      if (rx > 0 && ry > 0) return { x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry };
    }
    var xM = shapeStr.match(/\bx="([^"]+)"/), yM = shapeStr.match(/\by="([^"]+)"/), wM = shapeStr.match(/\bwidth="([^"]+)"/), hM = shapeStr.match(/\bheight="([^"]+)"/);
    if (xM && yM && wM && hM) {
      return { x: parseFloat(xM[1]), y: parseFloat(yM[1]), w: parseFloat(wM[1]), h: parseFloat(hM[1]) };
    }
    return null;
  }

  var processedMaskIds = [];
  var searchFrom = 0;
  while (true) {
    var mIdx = svgString.indexOf('<g mask="url(#', searchFrom);
    if (mIdx === -1) break;
    var mEnd = findClosingG(svgString, mIdx);
    if (mEnd <= mIdx) { searchFrom = mIdx + 1; continue; }
    var maskContent = svgString.slice(mIdx, mEnd);

    // Must contain a linked image
    var imgHrefMatch = maskContent.match(/xlink:href="(images\/[^"]+)"/);
    if (!imgHrefMatch) { searchFrom = mEnd; continue; }
    var href = imgHrefMatch[1];

    // Get image dimensions
    var imgTagMatch = maskContent.match(/<image\b[^>]*\/>/);
    if (!imgTagMatch) { searchFrom = mEnd; continue; }
    var iw = parseFloat((imgTagMatch[0].match(/width="([^"]+)"/) || [0,0])[1]);
    var ih = parseFloat((imgTagMatch[0].match(/height="([^"]+)"/) || [0,0])[1]);

    // Extract the mask ID from the <g mask="url(#maskId)"> attribute
    var maskRefMatch = maskContent.match(/^<g[^>]*mask="url\(#([^)]+)\)"/);
    if (!maskRefMatch) { searchFrom = mEnd; continue; }
    var maskId = maskRefMatch[1];

    // Look up the <mask id="maskId"> definition and extract its shape content
    var maskDefRe = new RegExp('<mask\\b[^>]*\\bid="' + escapeRegex(maskId) + '"[^>]*>([\\s\\S]*?)<\\/mask>');
    var maskDefMatch = svgString.match(maskDefRe);

    // Extract position and dimensions directly from the transformed <g> or <image> tag inside maskContent
    var tagGMatch = maskContent.match(/<g\b[^>]*transform="translate\(([^,)]+)[,\s]+([^)]+)\)"/);
    var tagImgMatch = maskContent.match(/<image\b([^>]*)\/>/);

    var ix = 0, iy = 0, iwReal = iw, ihReal = ih;

    if (tagGMatch) {
      ix = parseFloat(tagGMatch[1]);
      iy = parseFloat(tagGMatch[2]);
    }
    if (tagImgMatch) {
      var attrs = tagImgMatch[1];
      var wM = attrs.match(/\bwidth="([^"]+)"/);
      var hM = attrs.match(/\bheight="([^"]+)"/);
      if (wM && parseFloat(wM[1]) > 0) iwReal = parseFloat(wM[1]);
      if (hM && parseFloat(hM[1]) > 0) ihReal = parseFloat(hM[1]);
    }

    // Fallback to maskNodes lookup if needed
    if (ix === 0 && iy === 0) {
      for (var ni = 0; ni < maskNodes.length; ni++) {
        if (maskNodes[ni].href === href) { 
          ix = maskNodes[ni].x; 
          iy = maskNodes[ni].y; 
          if (iwReal === 0 || iwReal === iw) iwReal = maskNodes[ni].w;
          if (ihReal === 0 || ihReal === ih) ihReal = maskNodes[ni].h;
          break; 
        }
      }
    }

    var clipId = 'maskclip_' + maskClipIdx++;
    var clipShapeContent;

    if (maskDefMatch && maskDefMatch[1].trim()) {
      // Use the actual mask shape geometry (circle, path, ellipse, etc.)
      // Coordinates are already in frame-relative space from Figma's SVG export
      clipShapeContent = maskDefMatch[1].trim();
      processedMaskIds.push(maskId);
    } else {
      // Fallback: use image bounds as a rect (edge case safety net)
      clipShapeContent = '<rect x="' + ix + '" y="' + iy + '" width="' + iwReal + '" height="' + ihReal + '"/>';
    }

    // Build replacement: 
    // 1. Outer <g> applies the clipPath in absolute frame space (no transform = no double-offset).
    // 2. Inner <g> translates the image (Illustrator requires a translate transform for correct image positioning).
    // 3. Image uses iwReal/ihReal aligned to mask bounds.
    var replacement =
      '<defs><clipPath id="' + clipId + '">' + clipShapeContent + '</clipPath></defs>' +
      '<g clip-path="url(#' + clipId + ')">' +
      '<g transform="translate(' + ix + ',' + iy + ')">' +
      '<image x="0" y="0" width="' + iwReal + '" height="' + ihReal +
      '" preserveAspectRatio="none" xlink:href="' + href + '"/></g></g>';
    // Keep every OTHER child of the masked group (text, shapes). The old code replaced the whole
    // <g mask> with only the clipped image, silently deleting anything else inside the Figma mask
    // group -- e.g. page 6's "ALIGN . BUILD . DELIVER" text sits inside the same Mask group as the
    // photo and vanished from the SVG entirely. Strip the image wrapper we just re-emitted, keep the
    // remainder, and place it right after the clipped image so z-order is unchanged.
    var leftover = '';
    try {
      var innerStart = maskContent.indexOf('>') + 1;
      var innerEnd = maskContent.lastIndexOf('</g>');
      var inner = (innerStart > 0 && innerEnd > innerStart) ? maskContent.slice(innerStart, innerEnd) : '';
      var imgWrapRe = /<g\b[^>]*>\s*<image\b[^>]*\/>\s*<\/g>/;
      if (imgWrapRe.test(inner)) inner = inner.replace(imgWrapRe, '');
      else inner = inner.replace(/<image\b[^>]*\/>/, '');
      if (/\S/.test(inner)) leftover = inner;
    } catch (eLeft) { leftover = ''; }
    // The clip shape was copied from the <mask>: a filled clipPath DRAWS its fill in Illustrator, so remove it.
    replacement = stripClipPathFills(replacement);
    replacement += leftover;
    svgString = svgString.slice(0, mIdx) + replacement + svgString.slice(mEnd);
    searchFrom = mIdx + replacement.length;
  }

  // Clean up orphaned <mask> definitions that were converted to <clipPath>
  for (var mi = 0; mi < processedMaskIds.length; mi++) {
    var orphanRe = new RegExp('<mask\\b[^>]*\\bid="' + escapeRegex(processedMaskIds[mi]) + '"[^>]*>[\\s\\S]*?<\\/mask>\\s*');
    svgString = svgString.replace(orphanRe, '');
  }

  return { 
    svgString: svgString, 
    imageFiles: imageFiles, 
    rasterCount: rasterCount, 
    textMeta: textMetaList || [],
    liveFx: liveFx,
    debugInfo: {
      rawSvgString: rawSvgString,
      nodeTree: dumpNodeHierarchy(node)
    }
  };
}

figma.ui.onmessage = async function(msg) {
  if (msg.type === "resize") {
    figma.ui.resize(msg.width, msg.height);
    return;
  }
  // Panel theme preference ("auto" | "light" | "dark"). A plugin iframe has no reliable
  // localStorage, so it round-trips through figma.clientStorage: the UI asks once on load
  // ("ui-ready") and reports changes ("set-ui-theme").
  if (msg.type === "ui-ready") {
    var savedTheme = "auto";
    try { savedTheme = (await figma.clientStorage.getAsync("uiTheme")) || "auto"; } catch (eTheme) {}
    var savedFontNames = "";
    try { savedFontNames = (await figma.clientStorage.getAsync("fontPsNames")) || ""; } catch (eFn) {}
    var savedFontList = "";
    try { savedFontList = (await figma.clientStorage.getAsync("fontPsList")) || ""; } catch (eFl) {}
    figma.ui.postMessage({ type: "ui-pref", theme: savedTheme, fontNames: savedFontNames, fontList: savedFontList });
    return;
  }
  if (msg.type === "set-font-list") {
    try { await figma.clientStorage.setAsync("fontPsList", String(msg.text || "")); } catch (eFlSet) {}
    return;
  }
  if (msg.type === "set-font-names") {
    try { await figma.clientStorage.setAsync("fontPsNames", String(msg.text || "")); } catch (eFnSet) {}
    return;
  }
  if (msg.type === "set-ui-theme") {
    try { await figma.clientStorage.setAsync("uiTheme", msg.theme); } catch (eThemeSet) {}
    return;
  }
  if (msg.type === "scan-images-dpi") {
    try {
      await runDpiScan(msg);
    } catch (e) {
      figma.ui.postMessage({type:"scan-error", message:"Scan failed: " + (e && e.message ? e.message : String(e))});
    }
    return;
  }
  if (msg.type === "focus-node") {
    // Zoom only -- deliberately does NOT touch figma.currentPage.selection.
    // Selecting the image node would drop the user's frame selection, which
    // disables Export and invalidates the scan they're reading.
    try {
      var fNode = await figma.getNodeByIdAsync(msg.nodeId);
      if (fNode) figma.viewport.scrollAndZoomIntoView([fNode]);
    } catch (e) {}
    return;
  }
  // ---- FramePress Affinity engine (vendored; see engine/build-engine.js) -------------------------
  // The UI sends "fp-affinity-extract" instead of "export-selected" for the Affinity target. The
  // scene is walked by FramePress's own walker (buildIDMFromFrames) and the finished document is
  // posted back for the UI-side IDML writer. Everything below is additive: the legacy Affinity and the
  // whole Illustrator pipeline are untouched.
  // Scaled exports work on disposable clones (Node.rescale scales children, strokes and font sizes
  // together). They must outlive the extraction because PNG fallbacks render them afterwards, so the
  // UI asks for cleanup once the package is written.
  if (msg.type === "fp-cleanup") { fpRemoveScaledClones(); return; }
  if (msg.type === "fp-affinity-extract") {
    try {
      fpRemoveScaledClones();
      var fpNodes = figma.currentPage.selection.filter(function(n) {
        return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1 && n.absoluteBoundingBox;
      });
      if (fpNodes.length === 0) {
        figma.ui.postMessage({ type: "fp-error", message: "Select at least one Frame, Group, Component, or Instance." });
        return;
      }
      // Canvas reading order, same rule FramePress uses.
      fpNodes.sort(function(a, b) {
        var yd = a.absoluteTransform[1][2] - b.absoluteTransform[1][2];
        if (Math.abs(yd) > 50) return yd;
        return a.absoluteTransform[0][2] - b.absoluteTransform[0][2];
      });
      if (msg.scaleMode === "fixed") {
        var fpTargetW = computeTargetWidthPoints(msg, fpNodes);
        var fpScaled = [];
        for (var si = 0; si < fpNodes.length; si++) {
          var fpK = computeFrameScale(fpNodes[si], msg, fpTargetW);
          if (!(fpK > 0) || Math.abs(fpK - 1) < 0.0005) { fpScaled.push(fpNodes[si]); continue; }
          if (!fpScaleHost) { fpScaleHost = figma.createPage(); fpScaleHost.name = "[Temp] Affinity Scale"; await fpScaleHost.loadAsync(); }
          var fpClone = fpNodes[si].clone();
          fpScaleHost.appendChild(fpClone);
          fpClone.x = fpNodes[si].x; fpClone.y = fpNodes[si].y;
          fpClone.rescale(fpK);
          fpScaled.push(fpClone);
        }
        fpNodes = fpScaled;
      }
      var fpColor = msg.colorMode === "CMYK" ? "CMYK" : "RGB";
      var fpSetup = {
        docName: figma.root.name || undefined,
        intent: fpColor === "CMYK" ? "print" : "web",
        unit: "pt", pageWidth: 0, pageHeight: 0,
        layoutMode: "single", facingPages: false, spineWidth: 0,
        bleed: { top: 0, bottom: 0, inside: 0, outside: 0 },
        margins: { top: 0, bottom: 0, inside: 0, outside: 0 },
        presetName: "auto"
      };
      var fpSettings = {
        // CMYK needs a real built-in press profile id: "" made the engine throw 'Unsupported ICC profile ""'
        colorSpace: fpColor, iccProfile: fpColor === "CMYK" ? "FOGRA51" : "", renderingIntent: "relative", pdfStandard: "None",
        exportFormat: "single", exportType: "idml-affinity",
        maxDPI: parseInt(msg.imageDpi, 10) || 300, maxInkCoverage: 300, integerCMYK: false,
        roundingMode: "nearest", trueKBlack: false, richBlackMode: "none", overprintBlack: false,
        showCropMarks: false, showRegistration: false, showColorBars: false, showPageInfo: false,
        textToOutlines: false, compression: "standard", pageRange: "all",
        autoFixMinStroke: false, autoFixPureK: false, autoFixWhiteOverprint: false
      };
      // Real PostScript names from Figma itself (see waResolveFontPsNames), so Affinity opens every font in the right weight.
      var fpPsPage = null;
      try {
        fpPsPage = figma.createPage();
        fpPsPage.name = "[Temp] Font names";
        var fpPs = await waResolveFontPsNames(fpNodes, fpPsPage);
        figma.ui.postMessage({ type: "font-ps-names", names: fpPs.names, error: fpPs.error, fontCount: fpPs.fontCount });
      } catch (eFpPs) {
        figma.ui.postMessage({ type: "font-ps-names", names: {}, error: String(eFpPs && eFpPs.message || eFpPs), fontCount: 0 });
      }
      if (fpPsPage) { try { fpPsPage.remove(); } catch (eFpPsRm) {} }
      globalThis.FP_SHADOWS_AS_IMAGES = msg.liveEffects === false;
      var fpDoc = await FPEngine.buildIDMFromFrames(fpNodes, fpSetup, fpSettings, function(step, percent) {
        figma.ui.postMessage({ type: "fp-progress", step: step, percent: percent });
      }, null, undefined);
      var fpAll = (fpDoc.pages || []).concat(fpDoc.masterPages || []);
      for (var pi = 0; pi < fpAll.length; pi++) {
        await fpFixGradients(fpAll[pi].elements);
        await fpDropIgnoredSpread(fpAll[pi].elements);
        if (globalThis.FP_SHADOWS_AS_IMAGES) await fpShadowsToImages(fpAll[pi].elements);
      }
      figma.ui.postMessage({ type: "fp-extracted", doc: fpDoc, frameCount: fpNodes.length });
    } catch (eFp) {
      figma.ui.postMessage({ type: "fp-error", message: "Affinity export failed: " + (eFp && eFp.message ? eFp.message : String(eFp)) });
    }
    return;
  }
  // Complex vector content the writer cannot express natively is rendered to a PNG here, with the
  // live-text layers hidden for the render so the picture holds no text.
  if (msg.type === "fp-png-fallback") {
    var fpReply = { type: "fp-png-fallback-result", nodeId: msg.nodeId };
    try {
      var fpNode = await figma.getNodeByIdAsync(msg.nodeId);
      if (fpNode && "exportAsync" in fpNode) {
        var fpHidden = [];
        var fpHideIds = msg.hideNodeIds || [];
        for (var hi = 0; hi < fpHideIds.length; hi++) {
          var ht = await figma.getNodeByIdAsync(fpHideIds[hi]);
          if (ht && "visible" in ht && ht.visible) { ht.visible = false; fpHidden.push(ht); }
        }
        try {
          fpReply.bytes = await fpNode.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } });
        } finally {
          for (var hj = 0; hj < fpHidden.length; hj++) fpHidden[hj].visible = true;
        }
      } else {
        fpReply.error = "Node not found or not exportable";
      }
    } catch (eFb) { fpReply.error = (eFb && eFb.message) ? eFb.message : String(eFb); }
    figma.ui.postMessage(fpReply);
    return;
  }
  // "Replace with higher-res..." -- link a full-resolution original to an image layer. The store is
  // FramePress's own (pluginData + tiles on a separate page), so both plugins read the same link.
  if (msg.type === "FULLRES_GET_TARGET") {
    try {
      var frTarget = await figma.getNodeByIdAsync(msg.payload.nodeId);
      var frSize = frTarget && !frTarget.removed && "fills" in frTarget ? await FPEngine.getPreviewSize(frTarget) : null;
      if (!frTarget || !frSize) {
        figma.ui.postMessage({ type: "FULLRES_TARGET_INFO", payload: { nodeId: msg.payload.nodeId, error: "That layer has no image." } });
      } else {
        figma.ui.postMessage({ type: "FULLRES_TARGET_INFO", payload: { nodeId: msg.payload.nodeId, width: frSize.width, height: frSize.height, linked: !!frTarget.getPluginData("fpFullRes") } });
      }
    } catch (eFr) {
      figma.ui.postMessage({ type: "FULLRES_TARGET_INFO", payload: { nodeId: msg.payload.nodeId, error: (eFr && eFr.message) ? eFr.message : "Could not read the layer." } });
    }
    return;
  }
  if (msg.type === "FULLRES_IMPORT") {
    try {
      await FPEngine.importFullRes(msg.payload);
      figma.ui.postMessage({ type: "FULLRES_IMPORTED", payload: { nodeId: msg.payload.nodeId } });
    } catch (eFi) {
      figma.ui.postMessage({ type: "FULLRES_ERROR", payload: { nodeId: msg.payload.nodeId, error: (eFi && eFi.message) ? eFi.message : "Could not store the full-resolution image." } });
    }
    return;
  }
  if (msg.type === "export-selected") {
    rasterFallbackDebug = [];
    LIVE_FX_ON = !!msg.liveEffects && msg.exportTarget !== "affinity";
    LIVE_FX_SEQ = 0;
    var nodes = figma.currentPage.selection.filter(function(n) {
      return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
    });
    if (nodes.length === 0) {
      figma.ui.postMessage({type:"error",message:"Select at least one Frame, Group, Component, or Instance."});
      return;
    }
    try {
      var validNodes = [];
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].absoluteBoundingBox) validNodes.push(nodes[i]);
      }
      nodes = validNodes;

      // Sort nodes top-down, left-to-right
      nodes.sort(function(a, b) {
        var aBox = a.absoluteBoundingBox, bBox = b.absoluteBoundingBox;
        if (Math.abs(aBox.y - bBox.y) < 10) return aBox.x - bBox.x;
        return aBox.y - bBox.y;
      });

      var targetWidthPoints = computeTargetWidthPoints(msg, nodes);
      var gap = parseFloat(msg.gapSpacing !== undefined ? msg.gapSpacing : 72);
      var requestedFramesPerRow = parseInt(msg.framesPerRow) || 5;

      // Smart Aspect Ratio Multi-Part Guard: Prevent Illustrator 'Artboard Out of Bounds' errors
      var MAX_IL_CANVAS_WIDTH = 14000;
      
      var gap = parseFloat(msg.gapSpacing !== undefined ? msg.gapSpacing : 72);
      var requestedFramesPerRow = parseInt(msg.framesPerRow) || 5;

      // Estimate average frame width & height
      var sumW = 0, sumH = 0;
      for (var i = 0; i < nodes.length; i++) {
        var s = (msg.scaleMode === "fixed") ? (targetWidthPoints / nodes[i].width) : 1.0;
        sumW += Math.round(nodes[i].width * s);
        sumH += Math.round(nodes[i].height * s);
      }
      var avgW = (sumW / nodes.length) + gap;
      var avgH = (sumH / nodes.length) + gap;

      var framesPerRow = requestedFramesPerRow;
      
      // Calculate max capacity for a safe-canvas boundary
      var maxSafeCols = Math.max(1, Math.floor(MAX_IL_CANVAS_WIDTH / avgW));
      var maxSafeRows = Math.max(1, Math.floor(MAX_IL_CANVAS_WIDTH / avgH));
      framesPerRow = Math.min(framesPerRow, maxSafeCols);
      var maxFramesPerChunk = Math.max(1, framesPerRow * maxSafeRows);
      
      // Segment nodes into chunks
      var nodeChunks = [];
      for (var i = 0; i < nodes.length; i += maxFramesPerChunk) {
        nodeChunks.push(nodes.slice(i, i + maxFramesPerChunk));
      }

      var pageName = figma.currentPage.name.replace(/[^a-zA-Z0-9_\s-]/g,"").replace(/\s+/g,"_") || "export";
      var modeSuffix = (msg.colorMode === "CMYK") ? "_CMYK" : "_RGB";
      pageName = pageName + modeSuffix;
      
      figma.ui.postMessage({ type: "export-init", folderName: pageName });

      figma.ui.postMessage({ type: "status", message: "Checking source image resolution..." });
      var dpiSummary = null;
      try {
        dpiSummary = await computeExportImageDpiSummary(nodes, msg, targetWidthPoints);
      } catch (eDpiSummary) {
        dpiSummary = null; // Never let this pre-flight check take down the real export.
      }

      var activeFonts = {};
      var missingFonts = [];
      var affinityFontMap = {}; // walkFrameElement's fontMap param -- plain object, not a Map (postMessage-safe habits)
      var tempPage = figma.createPage();
      tempPage.name = "[Temp] Illustrator Export";

      // Affinity opens a font only by its exact PostScript name, which the Plugin API never reports. Figma's own
      // REST-style export of a text node does include it (style.fontPostScriptName), so ask for that once per
      // font the selection uses and hand the answers to the UI before any frame data arrives.
      if (msg.exportTarget === "affinity") {
        try {
          var psNames = await waResolveFontPsNames(nodes, tempPage);
          figma.ui.postMessage({ type: "font-ps-names", names: psNames.names, error: psNames.error, fontCount: psNames.fontCount });
        } catch (ePsNames) {
          figma.ui.postMessage({ type: "font-ps-names", names: {}, error: String(ePsNames && ePsNames.message || ePsNames) });
        }
      }

      var globalNodeIndex = 0;

      for (var c = 0; c < nodeChunks.length; c++) {
        var chunkNodes = nodeChunks[c];
        
        // Calculate grid coords for THIS chunk
        var gridCoords = [];
        var currentRowMaxH = 0;
        var currentY = 0;
        var currentX = 0;
        
        for (var i = 0; i < chunkNodes.length; i++) {
          var node = chunkNodes[i];
          var frameScaleFactor = computeFrameScale(node, msg, targetWidthPoints);
          var scaledW = Math.round(node.width * frameScaleFactor);
          var scaledH = Math.round(node.height * frameScaleFactor);

          var col = i % framesPerRow;
          if (col === 0) {
            if (i > 0) currentY += currentRowMaxH + gap;
            currentX = 0;
            currentRowMaxH = 0;
          } else {
            currentX += Math.round(chunkNodes[i-1].width * ((msg.scaleMode === "fixed") ? (targetWidthPoints / chunkNodes[i-1].width) : 1.0)) + gap;
          }
          if (scaledH > currentRowMaxH) { currentRowMaxH = scaledH; }
          gridCoords.push({ x: currentX, y: currentY, scale: frameScaleFactor });
        }
        
        var totalW = 0;
        for (var k = 0; k < gridCoords.length; k++) {
          var rightEdge = gridCoords[k].x + (chunkNodes[k].width * gridCoords[k].scale);
          if (rightEdge > totalW) totalW = rightEdge;
        }
        var totalH = currentY + currentRowMaxH;

        var chunkFileName = pageName + (nodeChunks.length > 1 ? ("_Part" + (c+1)) : "") + ".svg";
        
        figma.ui.postMessage({
          type:"export-chunk-start", 
          totalW: Math.round(totalW), 
          totalH: Math.round(totalH), 
          fileName: chunkFileName,
          scaleFactor: chunkNodes[0] ? ((msg.scaleMode === "fixed") ? (targetWidthPoints / Math.round(chunkNodes[0].width)) : 1.0) : 1
        });
        
        for (var i = 0; i < chunkNodes.length; i++) {
          var node = chunkNodes[i];
          globalNodeIndex++;
          figma.ui.postMessage({
            type: "progress", 
            current: globalNodeIndex, 
            total: nodes.length, 
            message: "Segment text & vectors (" + globalNodeIndex + "/" + nodes.length + ")" 
          });
          
          var coords = gridCoords[i];
          var frameScaleFactor = coords.scale;

          // Font scanning
          var textNodesInFrame = [];
          collectTextNodes(node, textNodesInFrame, {stripHidden: msg.stripHidden});
          for (var tn = 0; tn < textNodesInFrame.length; tn++) {
            var txt = textNodesInFrame[tn];
            if (txt.fontName && txt.fontName !== figma.mixed) {
              var fKey = txt.fontName.family + " " + txt.fontName.style;
              activeFonts[fKey] = true;
            } else if (txt.fontName === figma.mixed) {
              try {
                var fn0 = txt.getRangeFontName(0, 1);
                if (fn0 && fn0 !== figma.mixed) {
                  var fKey0 = fn0.family + " " + fn0.style;
                  activeFonts[fKey0] = true;
                }
              } catch(e) {}
            }
            if (txt.hasMissingFont) {
              missingFonts.push(txt.name + " (in " + node.name + ")");
            }
          }

          var safeId = "FRAME__" + node.name.replace(/[^a-zA-Z0-9_-]/g,"_");

          // Affinity/IDML path: native scene-walker output (walkFrameElement, above) replaces the
          // SVG-round-trip entirely -- no processNode()/exportAsync("SVG") call at all for this
          // frame. Illustrator/JSX mode (the `else` branch) is completely untouched.
          if (msg.exportTarget === "affinity") {
            var elementTree = null;
            // Outline Strokes (2026-08-28) and Outline Text (re-enabled 2026-09-03): explicitly
            // requested for Affinity too, for the "just want it as-is, no editing needed" case --
            // walkFrameElement normally reads the REAL selected node directly (no clone, unlike
            // processNode above), so outlining must run on a disposable clone first, exactly like
            // the Illustrator path already does with its own tempPage, or this would permanently
            // destroy the user's real strokes/text.
            var walkTarget = node;
            var outlineClone = null;
            if (msg.outlineStrokes || msg.outlineText) {
              try {
                outlineClone = node.clone();
                tempPage.appendChild(outlineClone);
                outlineClone.x = node.x;
                outlineClone.y = node.y;
                outlineNodeTreeForAffinity(outlineClone, { outlineStrokes: !!msg.outlineStrokes, outlineText: !!msg.outlineText });
                walkTarget = outlineClone;
              } catch (eOutlineClone) {
                walkTarget = node; // Never let outlining failure block the export -- fall back to the real node.
              }
            }
            try {
              var pageOrigin = { x: walkTarget.absoluteTransform[0][2], y: walkTarget.absoluteTransform[1][2] };
              elementTree = await walkFrameElement(walkTarget, pageOrigin, affinityFontMap, frameScaleFactor);
            } catch (eWalk) {
              elementTree = null;
            }
            if (outlineClone) { try { outlineClone.remove(); } catch (eRemoveClone) {} }
            // frameW/frameH scaled by the SAME frameScaleFactor Custom Width already computes
            // (previously left raw here -- see this block's own real Affinity Custom-Width bug,
            // CHANGELOG.md) so the IDML page size (buildIdmlPackage's widthPt/heightPt, ui.html)
            // matches what walkFrameElement above just built its geometry at.
            figma.ui.postMessage({
              type: "frame-data", index: i,
              safeId: safeId,
              frameW: Math.round(node.width * frameScaleFactor),
              frameH: Math.round(node.height * frameScaleFactor),
              elementTree: elementTree,
              scaleFactor: frameScaleFactor
            });
          } else {
            var processed = await processNode(node, i, {
              outlineStrokes: msg.outlineStrokes,
              outlineText: msg.outlineText,
              stripHidden: msg.stripHidden,
              imageDpi: msg.imageDpi,
              frameScaleFactor: frameScaleFactor,
              tempPage: tempPage,
              liveEffects: LIVE_FX_ON
            });
            var parts = extractSvgParts(processed.svgString);

            figma.ui.postMessage({
              type:"frame-data", index:i,
              safeId:safeId,
              offsetX: Math.round(coords.x), // Clean top-left bound calculation
              offsetY: Math.round(coords.y), // Clean top-left bound calculation
              frameW:Math.round(node.width),
              frameH:Math.round(node.height),
              defs:parts.defs,
              content:parts.content,
              imageFiles:processed.imageFiles,
              textMeta:processed.textMeta || [],
              liveFx:processed.liveFx || [],
              debugInfo:processed.debugInfo,
              scaleFactor:frameScaleFactor,
              frameWidth:Math.round(node.width),
              frameHeight:Math.round(node.height)
            });

            processed = null;
          }
          await new Promise(function(r){setTimeout(r, 50);});
        }
        
        // Finalize this segmented Chunk into the Zip
        figma.ui.postMessage({type:"export-chunk-end"});
      }

      // Cleanup backstage page
      tempPage.remove();

      var fontList = Object.keys(activeFonts).sort();
      var fontManifest = "FONT MANIFEST - " + pageName + "\n";
      fontManifest += "========================================\n\n";
      fontManifest += "USED FONTS:\n";
      if (fontList.length === 0) fontManifest += "- No text layers found.\n";
      for (var fl = 0; fl < fontList.length; fl++) {
        fontManifest += "- " + fontList[fl] + "\n";
      }
      
      if (missingFonts.length > 0) {
        fontManifest += "\n!!! WARNING: MISSING FONTS DETECTED !!!\n";
        fontManifest += "Illustrator will substitute these fonts unless they are installed:\n";
        for (var mf = 0; mf < missingFonts.length; mf++) {
           fontManifest += "- " + missingFonts[mf] + "\n";
        }
      }

      figma.ui.postMessage({type:"status", message:"Finalizing ZIP package..."});
      figma.ui.postMessage({
        type: "export-complete",
        fontManifest: fontManifest,
        hasMissingFonts: missingFonts.length > 0,
        frameCount: nodes.length,
        dpiSummary: dpiSummary,
        rasterFallbackDebug: rasterFallbackDebug
      });
    } catch(err) {
      figma.ui.postMessage({type:"error",message:"Export failed: "+err.message});
    }
  }
  if (msg.type==="close") figma.closePlugin();
};

function updateSelection() {
  var sel = figma.currentPage.selection;
  var validSel = sel.filter(function(n) {
    return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
  });
  figma.ui.postMessage({
    type: "selection",
    count: validSel.length,
    names: validSel.slice(0, 3).map(function(n) { return n.name; }),
    // Used by the UI to tell whether a cached DPI scan still applies.
    ids: validSel.map(function(n) { return n.id; })
  });
}

// Listen for selection changes
figma.on("selectionchange", updateSelection);

// Initial call
updateSelection();

