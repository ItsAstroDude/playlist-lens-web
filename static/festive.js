/*
 * Festive season 2026: a string of lights across the top of the page, the same as the
 * app's Home. On from 1 December 2026 through the end of 1 January 2027 in the visitor's
 * own time, then off by itself with no new deploy.
 *
 * Decoration only: it never takes a click (pointer-events: none) and screen readers skip
 * it (aria-hidden). It twinkles with CSS only, and stays still with reduced motion.
 * Exports isFestive and garland for tests (node --test tests/).
 */
(function (root) {
  'use strict'

  var COLORS = ['#FFC86B', '#FF6B6B', '#7FE0A8', '#FFF1D0', '#8FCBFF']

  /** True while the lights are up: 1 Dec 2026 00:00 <= now < 2 Jan 2027 00:00, local time. */
  function isFestive(now) {
    var t = (now || new Date()).getTime()
    return t >= new Date(2026, 11, 1).getTime() && t < new Date(2027, 0, 2).getTime()
  }

  /** When the lights come down: local midnight starting 2 January 2027. */
  function festiveEnd() { return new Date(2027, 0, 2) }

  function round(n) { return Math.round(n * 10) / 10 }

  /**
   * Loops of wire hung from `top`, each sagging `sag` at its middle, with `perSwag` bulbs
   * evenly along each (quadratic curves, so every bulb sits on the wire, square to it).
   */
  function garland(width, swags, perSwag, sag, top) {
    top = top == null ? 1 : top
    var span = width / swags
    var path = 'M 0 ' + top
    var bulbs = []
    var hooks = [0]
    for (var s = 0; s < swags; s++) {
      var x0 = s * span, x1 = x0 + span
      path += ' Q ' + round(x0 + span / 2) + ' ' + round(top + sag * 2) + ' ' + round(x1) + ' ' + top
      for (var i = 1; i <= perSwag; i++) {
        var t = i / (perSwag + 1)
        var n = bulbs.length
        bulbs.push({
          x: round(x0 + span * t),
          y: round(top + 4 * sag * t * (1 - t)),
          color: COLORS[n % COLORS.length],
          phase: (n * 0.382) % 1,
          angle: round(Math.atan2(4 * sag * (1 - 2 * t), span) * 180 / Math.PI),
        })
      }
      hooks.push(round(x1))
    }
    return { path: path, bulbs: bulbs, hooks: hooks }
  }

  var api = { isFestive: isFestive, festiveEnd: festiveEnd, garland: garland, COLORS: COLORS }
  if (typeof module === 'object' && module.exports) { module.exports = api; return }
  if (!root.document) return

  // ── In the page ──────────────────────────────────────────────
  var doc = root.document
  var SVG = 'http://www.w3.org/2000/svg'
  var HEIGHT = 34, SAG = 12, TWINKLE_S = 5.2

  var CSS =
    '.festive-lights{position:absolute;top:0;left:0;width:100%;height:' + HEIGHT + 'px;' +
      'pointer-events:none;z-index:5;overflow:visible}' +
    '.festive-lights .bulb{animation:festive-twinkle ' + TWINKLE_S + 's ease-in-out infinite}' +
    '@keyframes festive-twinkle{0%,100%{opacity:1}50%{opacity:.45}}' +
    '@media (prefers-reduced-motion: reduce){.festive-lights .bulb{animation:none}}'

  function el(name, attrs) {
    var e = doc.createElementNS(SVG, name)
    for (var k in attrs) e.setAttribute(k, attrs[k])
    return e
  }

  function draw(svg) {
    var width = doc.documentElement.clientWidth
    // A loop roughly every 200px, at least three: the string looks the same on a phone and a monitor.
    var g = garland(width, Math.max(3, Math.round(width / 200)), 3, SAG)
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    svg.setAttribute('width', width)
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + HEIGHT)

    var defs = el('defs', {})
    COLORS.forEach(function (c, i) {
      var grad = el('radialGradient', { id: 'festive-glow-' + i })
      grad.appendChild(el('stop', { offset: '0', 'stop-color': c, 'stop-opacity': '0.75' }))
      grad.appendChild(el('stop', { offset: '1', 'stop-color': c, 'stop-opacity': '0' }))
      defs.appendChild(grad)
    })
    svg.appendChild(defs)
    svg.appendChild(el('path', { d: g.path, fill: 'none', stroke: '#e8e8e8', 'stroke-opacity': '0.32', 'stroke-width': '1' }))
    g.hooks.forEach(function (x) {
      svg.appendChild(el('circle', { cx: Math.min(Math.max(x, 2), width - 2), cy: 1.5, r: 1.5, fill: '#e8e8e8', 'fill-opacity': '0.45' }))
    })
    g.bulbs.forEach(function (b) {
      var ci = COLORS.indexOf(b.color)
      var grp = el('g', { transform: 'translate(' + b.x + ' ' + b.y + ') rotate(' + b.angle + ')' })
      var lit = el('g', { 'class': 'bulb' })
      lit.style.animationDelay = (-b.phase * TWINKLE_S).toFixed(2) + 's'
      lit.appendChild(el('circle', { cx: 0, cy: 9, r: 12, fill: 'url(#festive-glow-' + ci + ')' }))
      lit.appendChild(el('rect', { x: -2.5, y: 0, width: 5, height: 3, rx: 1, fill: 'rgba(60,60,70,0.95)' }))
      lit.appendChild(el('rect', { x: -3.5, y: 3, width: 7, height: 10, rx: 3.5, fill: b.color }))
      grp.appendChild(lit)
      svg.appendChild(grp)
    })
  }

  function hang() {
    var now = new Date()
    if (!isFestive(now)) return
    var style = doc.createElement('style')
    style.textContent = CSS
    doc.head.appendChild(style)
    var svg = el('svg', { 'class': 'festive-lights', 'aria-hidden': 'true', focusable: 'false', height: HEIGHT })
    doc.body.insertBefore(svg, doc.body.firstChild)
    draw(svg)
    var pending = 0
    root.addEventListener('resize', function () {
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(function () { draw(svg) })
    })
    // A tab left open over New Year: take the lights down at the stroke of 2 January.
    var left = festiveEnd().getTime() - now.getTime()
    if (left < 2147483647) setTimeout(function () { svg.remove(); style.remove() }, left)
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', hang)
  else hang()
})(typeof window !== 'undefined' ? window : globalThis)
