import fs from 'fs';import {parse} from '@babel/parser';import _traverse from '@babel/traverse';import _generate from '@babel/generator';
const traverse=_traverse.default||_traverse, generate=_generate.default||_generate;
const [inp,out]=process.argv.slice(2);const ast=parse(fs.readFileSync(inp,'utf8'),{sourceType:'module'});
const ids=new WeakMap();let n=0;const jobs=[];
traverse(ast,{Program(p){for(const [k,b] of Object.entries(p.scope.bindings)){if(!b.referenced&&b.path.isVariableDeclarator()&&b.path.node.init&&(b.path.node.init.type==='BooleanLiteral'||(b.path.node.init.type==='UnaryExpression'&&b.path.node.init.operator==='!'))){console.log('dead constant dropped:',k);b.path.remove();}}p.stop();}});
const rm=[];traverse(ast,{VariableDeclarator(p){const i=p.node.init;if(i&&i.type==='BinaryExpression'&&i.operator==='+'&&i.left.type==='StringLiteral'&&i.left.value===''&&i.right.type==='MemberExpression'&&i.right.object.type==='NewExpression'&&i.right.object.callee.name==='URL'){ids.set(p.scope.getBinding(p.node.id.name),'$A_'+i.right.object.arguments[0].value);rm.push(p);}}});
traverse(ast,{Identifier(p){if(!(p.isReferencedIdentifier()||p.isBindingIdentifier()))return;const b=p.scope.getBinding(p.node.name);if(!b)return;if(!ids.has(b))ids.set(b,'$'+(n++));jobs.push([p.node,ids.get(b)]);}});
for(const [node,name] of jobs)node.name=name;for(const p of rm)p.remove();
fs.writeFileSync(out,generate(ast,{compact:false}).code);console.log(inp.split('/').pop(),'bindings',n);
