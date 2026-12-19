// Cristian Camargo Filho · From Matter to Orbit I–III (2026).
// Reading routes follow the papers' Zenodo records. Questions guide comparison.
;(() => {
  'use strict'
  // Fixed positions keep the same landmarks on mobile and on each route change.
  const layout = {
    I: [60, 26], II: [200, 26], MAXIMUM: [340, 26],
    CHANNEL: [60, 88], BLIND: [340, 88],
    CUTS: [150, 150], FUSION: [250, 150],
    EXTERIOR: [60, 212], CHORDS: [200, 212], TRACE4: [340, 212],
    PATH: [200, 274], SPIN: [60, 336], SADDLES: [340, 336]
  }
  const topics = {
    'I II': ['How does gravity error enter an orbit?', 'Como o erro de gravidade entra na órbita?'],
    'I CHANNEL': ['What information does a sample preserve?', 'Que informação uma amostra preserva?'],
    'II MAXIMUM': ['How sensitive is the result to numerical error?', 'Como o erro numérico afeta o resultado?'],
    'II CHANNEL': ['How does measurement error affect a prediction?', 'Como o erro de medição afeta a previsão?'],
    'MAXIMUM BLIND': ['What does a single mass tell us?', 'O que uma massa total revela?'],
    'CHANNEL BLIND': ['Does a bulk measurement resolve composition?', 'Uma medida global identifica a composição?'],
    'CHANNEL CUTS': ['Where should the sample be taken?', 'Onde coletar a amostra?'],
    'CHANNEL EXTERIOR': ['What can a sample add to exterior gravity?', 'O que a amostra acrescenta à gravidade exterior?'],
    'EXTERIOR CHORDS': ['What if every diameter gives a tie?', 'E se todos os diâmetros derem empate?'],
    'EXTERIOR SPIN': ['When does inertia also fail to separate two models?', 'Quando a inércia também deixa os modelos empatados?'],
    'EXTERIOR PATH': ['Is the field identical everywhere or only on one orbit?', 'O campo coincide em toda parte ou só em uma órbita?'],
    'CHORDS TRACE4': ['Which line or point separates two predictions?', 'Que linha ou ponto separa duas previsões?'],
    'SPIN PATH': ['Which motion could reveal a difference?', 'Que movimento pode revelar uma diferença?'],
    'SPIN SADDLES': ['How does rotation affect the dynamics?', 'Como a rotação afeta a dinâmica?'],
    'PATH SADDLES': ['Which directions are worth testing?', 'Quais direções vale a pena testar?'],
    'PATH TRACE4': ['Where should the next observation go?', 'Onde fazer a próxima observação?'],
    'SADDLES TRACE4': ['What do the curvatures reveal together?', 'O que as curvaturas revelam em conjunto?'],
    'TRACE4 BLIND': ['Which internal differences leave a measurable signal?', 'Quais diferenças internas deixam um sinal mensurável?'],
    'TRACE4 FUSION': ['What information survives combining readings?', 'Que informação se conserva ao combinar leituras?'],
    'FUSION CUTS': ['When must the sampling plan change?', 'Quando é preciso mudar a coleta?']
  }

  function routes(ids, links, start, end) {
    const result = []
    function visit(path) {
      const last = path.at(-1)
      if (last === end) return result.push(path)
      for (const id of ids) {
        if (links.get(last).has(id) && !path.includes(id)) visit([...path, id])
      }
    }
    visit([start])
    return result.sort((a, b) => a.length - b.length)
  }

  function add(parent, tag, attrs = {}, text = '') {
    const el = tag === 'svg' || parent.ownerSVGElement !== undefined
      ? document.createElementNS('http://www.w3.org/2000/svg', tag)
      : document.createElement(tag)
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    if (text) el.textContent = text
    parent.append(el)
    return el
  }

  window.drawAtlasGraph = function (root, papers, pt) {
    const L = (en, br) => pt ? br : en
    const ids = papers.map(p => p.id)
    const byId = new Map(papers.map(p => [p.id, p]))
    const title = id => byId.get(id)[L('title_en', 'title_pt')]
    const links = new Map(papers.map(p => [p.id, new Set([
      ...p.cites, ...p.zenodo_cited_by, ...p.zenodo_reading, ...p.reading_returns
    ])]))
    const citation = (a, b) => byId.get(a).cites.includes(b) ? a : byId.get(b).cites.includes(a) ? b : ''
    root.replaceChildren()
    const main = add(root, 'div', {class: 'atlas-map'})
    const panel = add(main, 'div', {class: 'am-panel'})
    const picks = add(panel, 'div', {class: 'am-picks'})
    function picker(label, selected) {
      const select = add(add(picks, 'label', {}, label), 'select')
      for (const id of ids) add(select, 'option', {value: id}, id)
      select.value = selected
      return select
    }
    const from = picker(L('Start', 'Origem'), 'EXTERIOR')
    const swap = add(picks, 'button', {type: 'button', 'aria-label': L('Reverse route', 'Inverter percurso')}, '⇄')
    const to = picker(L('End', 'Destino'), 'FUSION')
    const status = add(panel, 'div', {class: 'am-status', 'aria-live': 'polite', 'aria-atomic': 'true'})
    const list = add(panel, 'ol', {class: 'am-list'})
    const other = add(panel, 'button', {type: 'button'}, L('Another shortest path →', 'Outra rota mínima →'))
    const map = add(main, 'div', {class: 'am-view'})
    const svg = add(map, 'svg', {viewBox: '0 0 400 362', role: 'group',
      'aria-label': L('Select a destination paper', 'Escolha um artigo de destino')})
    const lines = [], nodes = new Map()
    // A single line represents two reciprocal links. Citation takes visual priority.
    for (const a of ids) for (const b of links.get(a)) {
      if (ids.indexOf(a) >= ids.indexOf(b)) continue
      const [x1, y1] = layout[a], [x2, y2] = layout[b]
      const line = add(svg, 'line', {x1, y1, x2, y2, class: citation(a, b) ? 'am-cite' : 'am-read'})
      lines.push([line, a, b])
    }
    for (const id of ids) {
      const [x, y] = layout[id], w = Math.max(54, id.length * 10 + 18)
      const node = add(svg, 'g', {role: 'button', tabindex: 0, transform: 'translate(' + x + ' ' + y + ')'})
      add(node, 'title', {}, title(id))
      add(node, 'rect', {x: -w / 2, y: -18, width: w, height: 36, rx: 8})
      add(node, 'text', {'text-anchor': 'middle', y: 5}, id)
      node.onclick = () => { to.value = id; select(to) }
      node.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); node.onclick() }
      }
      nodes.set(id, node)
    }
    const legend = add(map, 'div', {class: 'am-legend'})
    add(legend, 'span', {class: 'am-cite'}, L('Citation', 'Citação'))
    add(legend, 'span', {class: 'am-read'}, L('Reading link', 'Sugestão de leitura'))
    add(map, 'p', {}, L('Select a node to change the destination. Each line can be followed both ways. A reading link does not establish a citation.',
      'Escolha um nó para mudar o destino. Cada linha permite ir e voltar. Uma sugestão de leitura não implica citação.'))

    let paths, selected, shortest
    function show() {
      const path = paths[selected]
      const index = id => path.indexOf(id)
      for (const [line, a, b] of lines) {
        const on = index(a) >= 0 && index(b) >= 0 && Math.abs(index(a) - index(b)) === 1
        line.classList.toggle('am-on', on)
      }
      for (const [id, node] of nodes) {
        const first = from.value === id, last = to.value === id
        node.classList.toggle('am-stop', index(id) >= 0)
        node.classList.toggle('am-end', first || last)
        node.setAttribute('aria-pressed', last)
        node.setAttribute('aria-label', (first ? L('Reverse route', 'Inverter percurso') : L('Destination', 'Destino')) + ' · ' + id + ' · ' + title(id))
      }
      const ordinal = (selected + 1) + '/' + shortest.length
      status.textContent = L('Shortest path ', 'Rota mínima ') + ordinal + ' · ' +
        paths.length + L(' paths without repeats', ' rotas sem repetição')
      list.replaceChildren()
      for (const [i, id] of path.entries()) {
        const row = add(list, 'li')
        add(row, 'a', {href: '#paper-' + id, title: title(id)}, id)
        if (i === path.length - 1) continue
        const next = path[i + 1], citing = citation(id, next)
        const label = citing ? citing + L(' cites ', ' cita ') + (citing === id ? next : id) : L('Reading link', 'Leitura sugerida')
        add(row, 'span', {class: citing ? 'am-cite' : 'am-read'}, label)
        const question = topics[id + ' ' + next] || topics[next + ' ' + id]
        if (question) add(row, 'p', {}, L(...question))
      }
      other.hidden = shortest.length < 2
    }
    function select(control) {
      if (from.value === to.value) {
        const previous = paths[selected]
        if (control === from) to.value = previous[0]
        else from.value = previous.at(-1)
      }
      paths = routes(ids, links, from.value, to.value)
      shortest = paths.filter(path => path.length === paths[0].length)
      selected = 0
      show()
    }
    from.onchange = () => select(from)
    to.onchange = () => select(to)
    swap.onclick = () => {
      const before = from.value
      from.value = to.value
      to.value = before
      select()
    }
    other.onclick = () => { selected = (selected + 1) % shortest.length; show() }
    select()
  }
})()
