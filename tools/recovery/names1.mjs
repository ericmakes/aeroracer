// Restore names the minifier left evidence of: `{ key: x }` (once `{ key }`), `{ key: x } = obj`, `this.key = x`.
import fs from 'fs';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';import _generate from '@babel/generator';import * as t from '@babel/types';
const traverse=_traverse.default||_traverse, generate=_generate.default||_generate;
const [inp,out]=process.argv.slice(2);const ast=parse(fs.readFileSync(inp,'utf8'),{sourceType:'module'});
const cand=new Map();const vote=(b,k,w)=>{if(!b||!t.isValidIdentifier(k)||k.length<3)return;let m=cand.get(b);if(!m)cand.set(b,m=new Map());m.set(k,(m.get(k)||0)+w);};
const globals=new Set();
traverse(ast,{
  Identifier(p){if(p.isReferencedIdentifier()&&!p.scope.hasBinding(p.node.name,true))globals.add(p.node.name);},
  ObjectProperty(p){const n=p.node;if(n.computed||n.key.type!=='Identifier')return;const k=n.key.name;
    if(p.parentPath.isObjectPattern()){const v=n.value.type==='AssignmentPattern'?n.value.left:n.value;if(v.type==='Identifier'&&v.name!==k)vote(p.scope.getBinding(v.name),k,3);}
    else if(n.value.type==='Identifier'&&n.value.name!==k)vote(p.scope.getBinding(n.value.name),k,2);},
  AssignmentExpression(p){const n=p.node;if(n.operator==='='&&n.left.type==='MemberExpression'&&!n.left.computed&&n.left.object.type==='ThisExpression'&&n.right.type==='Identifier'){const b=p.scope.getBinding(n.right.name);if(b&&b.kind==='param')vote(b,n.left.property.name,2);}},
});
let done=0,skipped=0,top=0;const RES=new Set(['arguments','eval','undefined','NaN','Infinity','name','length','event','status','top','self','parent','origin','screen','history','location','closed','frames','opener','scroll','focus','blur','close','open','stop','print','find','fetch','alert','confirm','prompt','performance','document','window','navigator','console']);
const list=[...cand].map(([b,m])=>{const tot=[...m.values()].reduce((a,c)=>a+c,0);const [k,v]=[...m].sort((a,c)=>c[1]-a[1])[0];return {b,k,v,tot};}).filter(x=>x.b.identifier.name.length<=3&&x.v/x.tot>=0.6&&!RES.has(x.k)&&!globals.has(x.k)&&t.isValidIdentifier(x.k,true));
for(const {b,k} of list){const old=b.identifier.name;const scope=b.scope;let name=k;
  const clash=nm=>scope.hasBinding(nm)||scope.hasGlobal(nm)||b.referencePaths.some(r=>r.scope.hasBinding(nm))||b.constantViolations.some(r=>r.scope.hasBinding(nm))||innerHas(scope,nm);
  if(clash(name)){skipped++;continue;}
  scope.rename(old,name);done++;if(scope.path.isProgram())top++;}
function innerHas(scope,nm){let hit=false;scope.path.traverse({Scope(p){if(p.scope.hasOwnBinding(nm)){hit=true;p.stop();}}});return hit;}
traverse(ast,{ObjectProperty(p){const n=p.node;if(!n.computed&&n.key.type==='Identifier'){const v=n.value.type==='AssignmentPattern'?n.value.left:n.value;if(v.type==='Identifier'&&v.name===n.key.name)n.shorthand=true;}}});
fs.writeFileSync(out,generate(ast,{compact:false}).code+'\n');console.log('renamed',done,'(top-level',top+')','skipped',skipped,'candidates',cand.size);
