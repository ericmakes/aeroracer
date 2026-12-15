import fs from 'fs';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';const traverse=_traverse.default||_traverse;
const ast=parse(fs.readFileSync(process.argv[2],'utf8'),{sourceType:'module'});const free=new Map();
traverse(ast,{Identifier(p){if(!p.isReferencedIdentifier())return;const n=p.node.name;if(p.scope.hasBinding(n,true))return;free.set(n,(free.get(n)||0)+1);}});
console.log([...free].sort((a,b)=>b[1]-a[1]).map(x=>x.join(':')).join(' '));
