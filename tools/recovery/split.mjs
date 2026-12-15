// Split the single recovered file into modules. Ranges are contiguous and in the original order, so the
// rebuilt bundle keeps the same statement order and can be compared with canon.mjs.
import fs from 'fs';import path from 'path';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';import _generate from '@babel/generator';import * as t from '@babel/types';
const traverse=_traverse.default||_traverse, generate=_generate.default||_generate;
const [inp,OUT]=process.argv.slice(2);
const EX='three/examples/jsm/';
const MODS=[
 ['sim/track.js',null],['sim/vehicles.js','CLASSES'],['sim/physics.js','L0'],['sim/dangers.js','on'],['sim/ai.js','K1'],['sim/race.js','MODES'],['sim/campaign.js','Jo'],
 ['@vendor','gi',{gi:['mergeGeometries',EX+'utils/BufferGeometryUtils.js'],fa:['mergeVertices',EX+'utils/BufferGeometryUtils.js']}],
 ['render/reef.js','Lh'],
 ['@vendor','Nv',{Nv:['GLTFLoader',EX+'loaders/GLTFLoader.js','BaseGLTFLoader'],xy:['MeshoptDecoder',EX+'libs/meshopt_decoder.module.js']}],
 ['render/gltf.js','vy'],
 ['@vendor','Py',{Py:['RGBELoader',EX+'loaders/RGBELoader.js']}],
 ['render/world.js','ht'],['render/sdf.js','St'],['render/models.js','MESH'],['render/fx.js','c_'],
 ['@vendor','g_',{g_:['clone',EX+'utils/SkeletonUtils.js','cloneSkinned']}],
 ['render/creatures.js','pos'],['render/chaos.js','E_'],
 ['@vendor','hp',{F_:['EffectComposer',EX+'postprocessing/EffectComposer.js'],bo:['UnrealBloomPass',EX+'postprocessing/UnrealBloomPass.js'],O_:['FXAAShader',EX+'shaders/FXAAShader.js'],up:['ShaderPass',EX+'postprocessing/ShaderPass.js'],Ao:['Pass',EX+'postprocessing/Pass.js'],Xu:['FullScreenQuad',EX+'postprocessing/Pass.js']}],
 ['render/post.js','G_'],['render/view.js','X_'],['scan.js','fp'],['input.js','Dt'],['audio.js','pT'],['menu.js','Ep'],['save.js','Rp'],['main.js','canvas'],
];
const ast=parse(fs.readFileSync(inp,'utf8'),{sourceType:'module'});let body=ast.program.body;
const imports=body.filter(n=>n.type==='ImportDeclaration');body=body.filter(n=>n.type!=='ImportDeclaration');
const nameOf=n=>n.type==='VariableDeclaration'?n.declarations[0].id.name:n.id?n.id.name:null;
const starts=MODS.map(([f,s])=>s===null?0:body.findIndex(n=>nameOf(n)===s));starts.forEach((s,i)=>{if(s<0)throw new Error('start not found: '+MODS[i][1]);if(i&&s<=starts[i-1])throw new Error('order: '+MODS[i][1]);});
const modOf=new Map();body.forEach((n,i)=>{let m=0;while(m+1<starts.length&&starts[m+1]<=i)m++;modOf.set(n,m);});
const stmtOf=p=>{while(p&&!p.parentPath?.isProgram())p=p.parentPath;return p?.node;};
let prog;traverse(ast,{Program(p){prog=p;p.stop();}});
// vendor renames
const vendorImp=new Map();// alias -> [real,path,order]
for(let m=0;m<MODS.length;m++){if(MODS[m][0]!=='@vendor')continue;const map=MODS[m][2];let ord=0;
  for(const [name,b] of Object.entries(prog.scope.bindings)){if(b.kind==='module')continue;const dm=modOf.get(stmtOf(b.path));if(dm!==m)continue;const ext=b.referencePaths.some(r=>{const q=modOf.get(stmtOf(r));return q!==m&&MODS[q][0]!=='@vendor';});if(ext&&!map[name])throw new Error('vendor binding used outside but not mapped: '+name+' in '+MODS[m][1]);}
  for(const [min,[real,p,alias]] of Object.entries(map)){const a=alias||real;if(prog.scope.hasBinding(a))throw new Error('alias clash '+a);prog.scope.rename(min,a);vendorImp.set(a,[real,p,m*100+ord++]);}}
// re-read bindings after rename
prog.scope.crawl();
const exp=new Set();const need=MODS.map(()=>new Map());const problems=[];
for(const [name,b] of Object.entries(prog.scope.bindings)){
  if(b.kind==='module'){for(const r of b.referencePaths){const m=modOf.get(stmtOf(r));need[m].set(name,{kind:'ext',node:b.path.parent,spec:b.path.node});}continue;}
  const dm=modOf.get(stmtOf(b.path));
  for(const r of [...b.referencePaths,...b.constantViolations]){const m=modOf.get(stmtOf(r));if(m===undefined||m===dm)continue;
    if(MODS[dm][0]==='@vendor'){if(MODS[m][0]==='@vendor')continue;const v=vendorImp.get(name);if(!v){problems.push('unmapped vendor ref '+name);continue;}need[m].set(name,{kind:'vendor',v});continue;}
    if(MODS[m][0]==='@vendor'){problems.push('vendor uses game binding '+name);continue;}
    if(m<dm)problems.push(`forward import: ${MODS[m][0]} uses ${name} from ${MODS[dm][0]}`);
    exp.add(name);need[m].set(name,{kind:'int',dm});}
  for(const r of b.constantViolations){const m=modOf.get(stmtOf(r));if(m!==dm&&r.node!==b.path.node)problems.push(`assigned across modules: ${name} (${MODS[dm][0]}) in ${MODS[m][0]}`);}}
if(problems.length){console.log([...new Set(problems)].join('\n'));}
// emit
const rel=(from,to)=>{let r=path.relative(path.dirname(from),to).replace(/\\/g,'/');return r.startsWith('.')?r:'./'+r;};
const gameMods=MODS.map((m,i)=>[m[0],i]).filter(([f])=>f!=='@vendor');
for(const [file,m] of gameMods){const stmts=body.filter(n=>modOf.get(n)===m);const head=[];
  if(file==='main.js'){head.push(`import './style.css';`);head.push(`import 'three';`);for(const [f,i] of gameMods)if(i<m)head.push(`import '${rel(file,f)}';`);}
  const n=need[m];const ns=[...n].filter(([,x])=>x.kind==='ext');
  const three=ns.filter(([,x])=>x.node.source.value==='three');if(three.some(([k,x])=>x.spec.type==='ImportNamespaceSpecifier'))head.push(`import * as THREE from 'three';`);const tn=three.filter(([,x])=>x.spec.type!=='ImportNamespaceSpecifier').map(([k])=>k).sort();if(tn.length)head.push(`import { ${tn.join(', ')} } from 'three';`);
  const vend=[...n].filter(([,x])=>x.kind==='vendor').sort((a,b)=>a[1].v[2]-b[1].v[2]);const byPath=new Map();for(const [alias,{v:[real,p]}] of vend){if(!byPath.has(p))byPath.set(p,[]);byPath.get(p).push(real===alias?real:`${real} as ${alias}`);}for(const [p,names] of byPath)head.push(`import { ${names.join(', ')} } from '${p}';`);
  const ints=[...n].filter(([,x])=>x.kind==='int');const byMod=new Map();for(const [k,x] of ints){if(!byMod.has(x.dm))byMod.set(x.dm,[]);byMod.get(x.dm).push(k);}for(const dm of [...byMod.keys()].sort((a,b)=>a-b))head.push(`import { ${byMod.get(dm).join(', ')} } from '${rel(file,MODS[dm][0])}';`);
  for(const [k,x] of ns.filter(([,x])=>x.node.source.value!=='three')){const src=x.node.source.value.replace(/^\.\/assets\//,'');head.push(`import ${k} from '${rel(file,'assets/'+src)}';`);}
  const out=stmts.map(s=>{const nm=nameOf(s);if(nm&&(exp.has(nm)||nm.length>3)&&(s.type==='VariableDeclaration'||s.type==='FunctionDeclaration'||s.type==='ClassDeclaration'))return t.exportNamedDeclaration(s);return s;});
  const code=head.join('\n')+'\n\n'+generate(t.program(out),{compact:false}).code+'\n';const fp=path.join(OUT,file);fs.mkdirSync(path.dirname(fp),{recursive:true});fs.writeFileSync(fp,code);console.log(file.padEnd(22),String(stmts.length).padStart(4),'statements',String(code.split('\n').length).padStart(6),'lines');}
