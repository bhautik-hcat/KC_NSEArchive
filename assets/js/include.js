// Replaces each [data-include] slot itself, because a wrapper div would break the sticky header
async function loadPartials() {
  const slots = Array.from(document.querySelectorAll('[data-include]'));
  const fragments = await Promise.all(slots.map(async slot => {
    const res = await fetch(slot.dataset.include);
    if (!res.ok) throw new Error(`${slot.dataset.include}: HTTP ${res.status}`);
    return res.text();
  }));
  slots.forEach((slot, i) => { slot.outerHTML = fragments[i]; });
}
