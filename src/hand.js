// "hand" style: handwriting that writes itself on, no paper. cream by default, gold for his words.
import { F } from './kit'
const css = document.createElement('style')
css.textContent = `.hand{font:clamp(26px,7.2vw,36px)/1.3 ${F.hand};color:#f8e8c2;text-shadow:0 2px 10px #000}.hand.gold{color:#f7cd72;font-family:${F.note};font-size:clamp(23px,6.4vw,34px)}.hand i{font-style:normal;opacity:0;transition:opacity .35s}.hand.on i{opacity:1}.hand b{font-weight:inherit;white-space:nowrap}`
document.head.append(css)
export function hand(el, s, { delay = 0, step = 45, gold } = {}) {
  let n = 0
  el.classList.add('hand'); el.classList.toggle('gold', !!gold); el.setAttribute('aria-label', s)
  el.innerHTML = s.split(' ').map(w => `<b>${[...w].map(c => `<i style="transition-delay:${delay + n++ * step}ms">${c}</i>`).join('')}</b>`).join(' ')
  el.offsetWidth; el.classList.add('on')
  return delay + n * step
}
