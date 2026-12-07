const fs=require('fs');const s=fs.readFileSync(process.argv[2],'utf8');
const grab=(start,endRe)=>{const i=s.indexOf(start);if(i<0)throw start;const rest=s.slice(i);const m=rest.search(endRe);return rest.slice(0,m)};
let code='const esc=t=>String(t);\n';
code+=grab("const LFMT=","\n")+'\n';
code+=grab("const FLAGS={","\nfunction buildLang")+'\n';
code+=grab("function checkPack(p){","\n// ")+'\n';
code+=grab("const FDAYS=","\nconst VENUES")+'\n';
code+=grab("const VENUES=","\nfunction formFields")+'\n';
code+=grab("function formFields(","\n// what a language")+'\n';
code+=grab("function formBad(","\nconst fLab")+'\n';
// witness helpers used by checkPack
const w0=s.indexOf('const WCOL=');const w1=s.indexOf('const wcount=');code+=s.slice(w0,w1)+'\n';
const b=s.indexOf('const BUILTIN=')+14;const e=s.indexOf('\n',b);
code+='const BUILTIN='+s.slice(b,e)+'\n';
code+='for(const k in BUILTIN){const E=checkPack(BUILTIN[k]);console.log(k,E.length?E:"ok")}';
try{eval(code)}catch(err){console.log('ERR',err.message)}
