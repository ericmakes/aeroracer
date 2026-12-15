import fs from 'fs';import {parse} from '@babel/parser';import _generate from '@babel/generator';import * as t from '@babel/types';const generate=_generate.default||_generate;
const [inp,out]=process.argv.slice(2);const ast=parse(fs.readFileSync(inp,'utf8'),{sourceType:'module'});const body=[];
for(const n of ast.program.body){if(n.type==='VariableDeclaration'&&n.declarations.length>1){for(const d of n.declarations)body.push(t.variableDeclaration(n.kind,[d]));}else body.push(n);}
ast.program.body=body;fs.writeFileSync(out,generate(ast,{compact:false}).code+'\n');console.log('statements',body.length);
