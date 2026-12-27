/* The logo: a sun of twelve petals, one for each rashi, in a ring of the 27 nakshatras with one picked out as "your star".
   small leaves out the ring and the centre, which blur below about 60 pixels. Drawn in a square from -100 to 100. */
const INK = '#2a1a08', RED = '#a51c28', TURMERIC = '#f7b916', each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const petals = k => ['a', 'b'].map((_, odd) => `<path fill="${odd ? INK : RED}" d="${each(6, i => { const t = (i * 60 + odd * 30) * Math.PI / 180, p = (x, y) => `${+((x * Math.cos(t) - y * Math.sin(t)) * k).toFixed(1)} ${+((x * Math.sin(t) + y * Math.cos(t)) * k).toFixed(1)}`; return `M${p(0, -94)}C${p(17, -76)} ${p(19, -58)} ${p(9.5, -41)}L${p(-9.5, -41)}C${p(-19, -58)} ${p(-17, -76)} ${p(0, -94)}Z`; })}"/>`).join('');
const small = petals(1) + `<circle r="31" fill="${RED}"/>`;
const full = each(27, i => { const a = i / 27 * 2 * Math.PI, mine = i === 3; return `<circle cx="${(91 * Math.sin(a)).toFixed(1)}" cy="${(-91 * Math.cos(a)).toFixed(1)}" r="${mine ? 6.5 : 3.8}" fill="${mine ? RED : INK}"/>`; }) + petals(.82) + `<circle r="25.5" fill="${RED}"/><circle r="13.5" fill="${TURMERIC}"/>`;
module.exports = {
  INK, TURMERIC, full, small,
  header: `<svg class="logo" viewBox="-96 -96 192 192" aria-hidden="true">${small}</svg>`,
  favicon: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-116 -116 232 232"><rect x="-116" y="-116" width="232" height="232" rx="44" fill="${TURMERIC}"/>${small}</svg>`).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%2F/g, '/').replace(/%22/g, "'").replace(/%3A/g, ':')
};
