// ui/toast.js: The small message that pops up at the bottom.

function toast(t, small) {
  const el = $('#toast');
  el.textContent = t;
  el.classList.toggle('sm', !!small);
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('on'), 2000);
}
