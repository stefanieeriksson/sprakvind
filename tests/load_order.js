// tests/load_order.js: the scripts share one global scope and load in the order listed in js/boot.js.
// Code that runs while a file loads (not inside a function) may only use names from EARLIER files,
// or from earlier in the same file (functions in the same file are fine anywhere). This checks that.
// Needs acorn:  npm install --no-save acorn   then   node tests/load_order.js [site folder]
// (tests/smoke.py runs it too; without acorn it says 'skipped' and passes.)
const path = require('path'),
  fs = require('fs');
let acorn;
try {
  acorn = require('acorn');
} catch (e) {
  console.log('load_order: skipped (run: npm install --no-save acorn)');
  process.exit(0);
}
const ROOT = process.argv[2] || path.join(__dirname, '..');
const boot = fs.readFileSync(path.join(ROOT, 'js/boot.js'), 'utf8');
const ORDER = new Function("return " + boot.match(/SCRIPTS = (\[[\s\S]*?\]);/)[1])();
const files = ORDER.map(f => ({
  f,
  ast: acorn.parse(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), { ecmaVersion: 2023 })
}));
let total = 0,
  bad = 0;
const decl = {};
files.forEach((F, fi) =>
  F.ast.body.forEach((n, k) => {
    total++;
    const add = (nm, kind, node) => {
      if (decl[nm]) {
        console.log('declared twice:', nm, 'in', F.f);
        bad++;
      }
      decl[nm] = { fi, k, kind, node };
    };
    if (n.type === 'FunctionDeclaration') add(n.id.name, 'fn', n);
    else if (n.type === 'VariableDeclaration')
      n.declarations.forEach(d => d.id.type === 'Identifier' && add(d.id.name, n.kind, d));
  })
);

function eagerRefs(node, skipRoot) {
  const refs = new Set(),
    calls = new Set();
  function visit(n, isRoot) {
    if (!n || typeof n.type !== 'string') return;
    if (
      !isRoot &&
      (n.type === 'FunctionExpression' ||
        n.type === 'ArrowFunctionExpression' ||
        n.type === 'FunctionDeclaration')
    )
      return;
    if (n.type === 'CallExpression' || n.type === 'NewExpression') {
      if (n.callee.type === 'Identifier') calls.add(n.callee.name);
      if (n.callee.type === 'FunctionExpression' || n.callee.type === 'ArrowFunctionExpression')
        visit(n.callee.body, true);
      else visit(n.callee);
      n.arguments.forEach(a => {
        if (a.type === 'ArrowFunctionExpression' || a.type === 'FunctionExpression') visit(a.body, true);
        else visit(a);
      });
      return;
    }
    if (n.type === 'Identifier') {
      refs.add(n.name);
      return;
    }
    if (n.type === 'MemberExpression') {
      visit(n.object);
      if (n.computed) visit(n.property);
      return;
    }
    if (n.type === 'Property') {
      if (n.computed) visit(n.key);
      visit(n.value);
      return;
    }
    for (const key in n) {
      if (key === 'type' || key === 'start' || key === 'end') continue;
      const v = n[key];
      if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && visit(x));
      else if (v && typeof v.type === 'string') visit(v);
    }
  }
  visit(node, !!skipRoot);
  refs.calls = calls;
  return refs;
}
const body = {};
for (const [nm, d] of Object.entries(decl)) {
  let fn = null;
  if (d.kind === 'fn') fn = d.node;
  else if (d.node.init && /Function/.test(d.node.init.type)) fn = d.node.init;
  if (fn) body[nm] = eagerRefs(fn.body, true);
}
files.forEach((F, fi) =>
  F.ast.body.forEach((n, k) => {
    if (n.type === 'FunctionDeclaration') return;
    const roots =
      n.type === 'VariableDeclaration'
        ? n.declarations.filter(d => d.init && !/Function/.test(d.init.type)).map(d => d.init)
        : [n];
    const seen = new Set(),
      q = [];
    roots.forEach(r => {
      const R = eagerRefs(r);
      R.forEach(x => q.push([x, null, R.calls.has(x)]));
    });
    while (q.length) {
      const [x, via, called] = q.pop();
      if (seen.has(x)) continue;
      seen.add(x);
      const d = decl[x];
      if (!d) continue;
      const later = d.fi > fi || (d.fi === fi && d.k > k && d.kind !== 'fn');
      if (later) {
        bad++;
        if (bad <= 25) console.log(`${F.f}#${k}: uses ${x}${via ? ' via ' + via : ''} from ${files[d.fi].f}`);
      }
      if (called && body[x]) body[x].forEach(y => q.push([y, x, body[x].calls.has(y)]));
    }
  })
);
console.log(
  bad
    ? `load_order: ${bad} problem(s)${bad > 25 ? ' (first 25 shown)' : ''}`
    : `load_order: ok (${files.length} files)`
);
process.exit(bad ? 1 : 0);
