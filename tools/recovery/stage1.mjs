import fs from 'fs';import path from 'path';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';import _generate from '@babel/generator';import * as t from '@babel/types';
const traverse=_traverse.default||_traverse, generate=_generate.default||_generate;
const SITE='/home/claude/aeroracer/site/assets', OUT=process.argv[2];
const src=fs.readFileSync('pretty.js','utf8');const ast=parse(src,{sourceType:'module'});const body=ast.program.body;
// 1. the vite preload polyfill
if(!generate(body[0]).code.includes('modulepreload'))throw new Error('first statement is not the preload polyfill');
// 2. the THREE namespace object
let nsIdx=-1,nsDecl=null;for(let i=0;i<body.length&&nsIdx<0;i++){const n=body[i];if(n.type!=='VariableDeclaration')continue;for(const d of n.declarations){const c=d.init&&generate(d.init).code;if(c&&c.startsWith('Object.freeze(Object.defineProperty({')&&c.includes('REVISION:')&&c.includes('WebGLRenderer:')){nsIdx=i;nsDecl=d;}}}
if(nsIdx<0)throw new Error('namespace not found');
const props=nsDecl.init.arguments[0].arguments[0].properties;const map=new Map();for(const p of props){if(p.key.name==='__proto__')continue;if(p.value.type!=='Identifier')throw new Error('odd ns prop '+p.key.name);if(!map.has(p.value.name))map.set(p.value.name,p.key.name);}
const NS=nsDecl.id.name;console.log('three exports mapped',map.size,'namespace',NS);
// 3. drop three core and the namespace declarator
const decl=body[nsIdx];decl.declarations=decl.declarations.filter(d=>d!==nsDecl);
ast.program.body=body.slice(nsIdx);
// 4. asset urls -> imports
const assetImports=[];const used=new Set();const files=new Set(fs.readdirSync(SITE));
const dehash=f=>f.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)$/,'$1');
traverse(ast,{VariableDeclarator(p){const i=p.node.init;if(i&&i.type==='BinaryExpression'&&i.operator==='+'&&i.left.type==='StringLiteral'&&i.left.value===''&&i.right.type==='MemberExpression'&&i.right.object.type==='NewExpression'&&i.right.object.callee.name==='URL'){const f=i.right.object.arguments[0].value;if(!files.has(f))throw new Error('missing asset '+f);assetImports.push([p.node.id.name,f]);p.remove();}}});
console.log('asset imports',assetImports.length);
// 5. free references to three's minified names -> real names
const usedThree=new Set();let nsUse=0;
traverse(ast,{Identifier(p){if(!p.isReferencedIdentifier())return;const n=p.node.name;if(p.scope.hasBinding(n,true))return;if(n===NS){p.node.name='THREE';nsUse++;return;}if(map.has(n)){const real=map.get(n);if(p.scope.hasBinding(real,true))throw new Error('name clash '+real);p.node.name=real;usedThree.add(real);}}});
console.log('three names used directly',usedThree.size,'namespace uses',nsUse);
// 6. emit
fs.mkdirSync(path.join(OUT,'src/assets'),{recursive:true});
const head=[`import * as THREE from 'three';`,`import { ${[...usedThree].sort().join(', ')} } from 'three';`];
const seen=new Map();for(const [id,f] of assetImports){const d=dehash(f);if(seen.has(d)&&seen.get(d)!==f)throw new Error('asset name clash '+d);seen.set(d,f);fs.copyFileSync(path.join(SITE,f),path.join(OUT,'src/assets',d));head.push(`import ${id} from './assets/${d}?url';`);}
const code=head.join('\n')+'\n\n'+generate(ast,{compact:false,retainLines:false}).code+'\n';
fs.writeFileSync(path.join(OUT,'src/game.js'),code);console.log('written',code.length,'bytes; assets',seen.size);
