// Restore small top-level names: a declaration whose value prints exactly like one in the November source
// (once the names inside it are already restored) takes that declaration's name. Repeats until nothing changes.
import fs from 'fs';import path from 'path';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';import _generate from '@babel/generator';import * as t from '@babel/types';
const traverse=_traverse.default||_traverse, generate=_generate.default||_generate;
const [inp,out]=process.argv.slice(2);const S='/home/claude/aeroracer/source-2026-11-16/src';
const MANUAL={Gc:'MAX_LEVEL',ec:'CIRCUIT_IDS',nd:'MODE_IDS',L0:'DT',rv:'allRoutes',Ch:'CIRCUITS_SCENERY',iv:'BIOME_MAPS',na:'lobes',nv:'ring',Lr:'beside'};
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='assets'?[]:walk(path.join(d,e.name))):e.name.endsWith('.js')?[path.join(d,e.name)]:[]);
const norm=n=>generate(n,{compact:true,comments:false}).code;
const asExpr=n=>n.type==='FunctionDeclaration'?t.functionExpression(null,n.params,n.body,n.generator,n.async):n.type==='ClassDeclaration'?t.classExpression(null,n.superClass,n.body):n;
const oldMap=new Map();for(const f of walk(S)){const a=parse(fs.readFileSync(f,'utf8'),{sourceType:'module'});for(let n of a.program.body){if(n.type==='ExportNamedDeclaration'&&n.declaration)n=n.declaration;const add=(name,expr)=>{const k=norm(expr);if(k.length<4)return;if(oldMap.has(k))oldMap.set(k,null);else oldMap.set(k,name);};if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')add(n.id.name,asExpr(n));else if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier'&&d.init)add(d.id.name,d.init);}}
const ast=parse(fs.readFileSync(inp,'utf8'),{sourceType:'module'});let prog;traverse(ast,{Program(p){prog=p;p.stop();}});
const log=[];const can=(nm)=>{if(prog.scope.hasBinding(nm)||prog.scope.hasGlobal(nm))return false;let inner=false;prog.traverse({Scope(p){if(p.scope!==prog.scope&&p.scope.hasOwnBinding(nm)){inner=true;p.stop();}}});return !inner;};
for(const [o,n] of Object.entries(MANUAL)){if(prog.scope.hasBinding(o)&&can(n)){prog.scope.rename(o,n);log.push([o,n,'manual']);}}
for(let round=0;round<6;round++){let ch=0;const seen=new Map();const items=[];for(const n of ast.program.body){if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')items.push([n.id.name,norm(asExpr(n))]);else if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier'&&d.init)items.push([d.id.name,norm(d.init)]);}
  for(const [,k] of items)seen.set(k,(seen.get(k)||0)+1);
  for(const [name,k] of items){if(name.length>3)continue;const nm=oldMap.get(k);if(!nm||seen.get(k)!==1||nm===name||!can(nm))continue;prog.scope.rename(name,nm);log.push([name,nm,'exact']);ch++;}
  if(!ch)break;}
traverse(ast,{ObjectProperty(p){const n=p.node;if(!n.computed&&n.key.type==='Identifier'){const v=n.value.type==='AssignmentPattern'?n.value.left:n.value;if(v.type==='Identifier'&&v.name===n.key.name)n.shorthand=true;}}});
fs.writeFileSync(out,generate(ast,{compact:false}).code+'\n');fs.writeFileSync('renames3.json',JSON.stringify(Object.fromEntries(log.map(([o,n])=>[o,n]))));console.log('renamed',log.length);console.log(log.map(l=>l[0]+'->'+l[1]).join(' '));
