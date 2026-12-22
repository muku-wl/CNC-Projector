// Parser and projection math self-test, no dependencies. Run: node test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const context=vm.createContext({console});
vm.runInContext(js.split('// ---- UI ----')[0]+'\nthis.api={parseGcode,classified,homography,map,validQuad,rect};',context);
const {parseGcode,classified,homography,map,validQuad,rect}=context.api;
const p=parseGcode('G21 G90 G17\nG0 X0 Y0 Z5\nG1 Z-1\nG1 X10 Y0\nG3 X10 Y0 I0 J5\nG0 Z5\nM30');
assert.equal(p.errors.length,0);assert(p.segments.length>30);assert.equal(p.segments[0].a.z,-1);
const a=p.segments.at(-1);assert(Math.abs(a.b.x-10)<1e-9&&Math.abs(a.b.y)<1e-9);
const inc=parseGcode('G20 G90\nG0 X0 Y0 Z0\nG91 G1 X1 Y2');assert.equal(inc.segments[0].b.x,25.4);assert.equal(inc.segments[0].b.y,50.8);
assert(parseGcode('G92 X0').errors.length);
assert(parseGcode('G90 G1 X1 Y2').errors.length);
const r=parseGcode('G21 G90 G17\nG0 X0 Y0 Z-1\nG3 X10 Y0 R5');assert.equal(r.errors.length,0);assert(Math.min(...r.segments.map(s=>s.b.y))<-4.9);
const split=classified({a:{x:0,y:0,z:1},b:{x:10,y:0,z:-1},type:'feed'},0);assert.equal(split[0].kind,'air');assert.equal(split[1].kind,'cut');assert.equal(split[0].b.x,5);
const src=rect(500,300),dest=[{x:100,y:700},{x:1000,y:680},{x:880,y:100},{x:160,y:120}];assert(validQuad(dest));
const H=homography(src,dest),inv=homography(dest,src);
for(const p of [...src,{x:150,y:250}]){const got=map(inv,map(H,p));assert(Math.hypot(got.x-p.x,got.y-p.y)<1e-6);}
assert(!validQuad([dest[0],dest[2],dest[1],dest[3]]));
console.log('Parser and projective transform tests passed.');
