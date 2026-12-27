import {hash} from 'node:crypto'
import {selectAll} from 'hast-util-select'
import {toText} from 'hast-util-to-text'
import {h} from 'hastscript'

// Run after heading slugs and GitHub alerts have been generated.
const paragraphPermalinks = () => (tree) => {
	const used = new Set(selectAll('[id]', tree).map(el => el.properties.id))
	const counts = new Map()
	for (const p of selectAll('p:not(.markdown-alert-title)', tree)) {
		if (p.properties.id) continue
		const text = toText(p).normalize().trim().replace(/\s+/gu, ' ')
		if (!text) continue

		const base = 'p-' + hash('sha256', text).slice(0, 16)
		let n = counts.get(base) || 1
		let id = base
		while (used.has(id)) id = base + '-' + (++n)
		counts.set(base, n)
		used.add(id)
		p.properties.id = id
		p.children.push(h('a.paragraph-anchor', {
			href: '#' + id,
			'aria-label': 'Link to this paragraph',
		}, '\u00a0¶'))
	}
}

export {
	paragraphPermalinks,
}
