// Restore top-level names (and parameter names) by matching against the 16 November source.
import fs from 'fs';import path from 'path';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';import _generate from '@babel/generator';import * as t from '@babel/types';
const traverse=_traverse.default||_traverse, generate=_generate.default||_generate;
const [inp,out]=process.argv.slice(2);const S='/home/claude/aeroracer/source-2026-11-16/src';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='assets'?[]:walk(path.join(d,e.name))):e.name.endsWith('.js')?[path.join(d,e.name)]:[]);
const sig=(node)=>{const m=new Map();const add=k=>m.set(k,(m.get(k)||0)+1);traverse(t.file(t.program([t.expressionStatement(t.cloneNode(node,true))])),{MemberExpression(p){if(!p.node.computed&&p.node.property.type==='Identifier')add('.'+p.node.property.name);},StringLiteral(p){add('"'+p.node.value);},NumericLiteral(p){add('#'+p.node.value);},ObjectProperty(p){if(!p.node.computed&&p.node.key.type==='Identifier')add(':'+p.node.key.name);},TemplateElement(p){add('`'+p.node.value.raw.slice(0,40));}});return m;};
const asExpr=n=>n.type==='FunctionDeclaration'?t.functionExpression(null,n.params,n.body,n.generator,n.async):n.type==='ClassDeclaration'?t.classExpression(null,n.superClass,n.body):n;
const decls=(ast)=>{const out=[];for(let n of ast.program.body){if(n.type==='ExportNamedDeclaration'&&n.declaration)n=n.declaration;if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')out.push({name:n.id.name,node:n,expr:asExpr(n)});else if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier'&&d.init)out.push({name:d.id.name,node:d,expr:d.init});}return out;};
const cos=(a,b)=>{let dot=0,na=0,nb=0;for(const [k,v] of a){na+=v*v;if(b.has(k))dot+=v*b.get(k);}for(const v of b.values())nb+=v*v;return dot/Math.sqrt(na*nb||1);};
const old=[];for(const f of walk(S)){const ast=parse(fs.readFileSync(f,'utf8'),{sourceType:'module'});for(const d of decls(ast)){const s=sig(d.expr);let n=0;for(const v of s.values())n+=v;if(n>=6)old.push({...d,s,n,file:path.relative(S,f)});}}
const ast=parse(fs.readFileSync(inp,'utf8'),{sourceType:'module'});const cur=[];for(const d of decls(ast)){const s=sig(d.expr);let n=0;for(const v of s.values())n+=v;if(n>=6)cur.push({...d,s,n});}
console.log('old decls',old.length,'current decls',cur.length);
const best=(x,list)=>{let b=null,bs=0,second=0;for(const y of list){const c=cos(x.s,y.s);if(c>bs){second=bs;bs=c;b=y;}else if(c>second)second=c;}return {b,bs,second};};
const pairs=[];for(const c of cur){const {b,bs,second}=best(c,old);if(!b||bs<0.6||bs-second<0.08)continue;const back=best(b,cur);if(back.b!==c)continue;pairs.push({c,o:b,bs});}
console.log('matched',pairs.length);
const prog=(()=>{let s;traverse(ast,{Program(p){s=p.scope;p.stop();}});return s;})();
let ren=0,par=0;const taken=new Set();const report=[];
for(const {c,o,bs} of pairs.sort((a,b)=>b.bs-a.bs)){const curName=c.name;
  if(curName.length<=3&&curName!==o.name&&!taken.has(o.name)&&!prog.hasBinding(o.name)&&!prog.hasGlobal(o.name)){let inner=false;prog.path.traverse({Scope(p){if(p.scope!==prog&&p.scope.hasOwnBinding(o.name)){inner=true;p.stop();}}});if(!inner){prog.rename(curName,o.name);taken.add(o.name);ren++;report.push(`${curName} -> ${o.name}  (${o.file}, ${bs.toFixed(2)})`);}}
  // parameters, by position, when counts agree
  const fo=o.expr,fc=c.expr;if(t.isFunction(fo)&&t.isFunction(fc)&&fo.params.length===fc.params.length){traverse(ast,{Function(p){if(p.node!==fc&&p.node!==c.node)return;fo.params.forEach((op,i)=>{const cp=p.node.params[i];const on=op.type==='Identifier'?op.name:op.type==='AssignmentPattern'&&op.left.type==='Identifier'?op.left.name:null;const cn=cp.type==='Identifier'?cp.name:cp.type==='AssignmentPattern'&&cp.left.type==='Identifier'?cp.left.name:null;if(!on||!cn||on===cn||cn.length>3)return;let bad=p.scope.hasBinding(on)||p.scope.hasGlobal(on);if(!bad)p.traverse({Scope(q){if(q.scope.hasOwnBinding(on)){bad=true;q.stop();}},Identifier(q){if(q.isReferencedIdentifier()&&q.node.name===on)bad=true;}});if(!bad){p.scope.rename(cn,on);par++;}});p.stop();}});}
}
traverse(ast,{ObjectProperty(p){const n=p.node;if(!n.computed&&n.key.type==='Identifier'){const v=n.value.type==='AssignmentPattern'?n.value.left:n.value;if(v.type==='Identifier'&&v.name===n.key.name)n.shorthand=true;}}});
fs.writeFileSync(out,generate(ast,{compact:false}).code+'\n');fs.writeFileSync('names2-report.txt',report.join('\n'));console.log('top-level renamed',ren,'params renamed',par);
