import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from '../src/App'

const html = renderToStaticMarkup(createElement(App))

describe('personal homepage', () => {
  it('opens in English with a Chinese language switch and a logo on every entry', () => {
    expect(html).toContain('>Education</h2>')
    expect(html).toContain('>Experience</h2>')
    expect(html).toContain('>中文</button>')
    expect(html).not.toContain('Antik')
    expect(html).toContain('<h1 id="name">Danyu LYU</h1>')
    expect(html.match(/class="logo logo--/g)).toHaveLength(8)
  })

  it('lists education and work separately, with current dates', () => {
    expect(html).toContain('id="education"')
    expect(html).toContain('id="experience"')
    expect(html.indexOf('id="education"')).toBeLessThan(html.indexOf('id="experience"'))
    expect(html).toContain('January 2027')
    expect(html).toContain('2025.05 – 2026.12')
    expect(html).toContain('2023.09 – 2024.06')
    expect(html).toContain('>Quit</span>')
    expect(html).toContain('>Incoming</span>')
    expect(html).toContain('>Distinction</span>')
    expect(html).toContain('>Outstanding Graduate</span>')
    expect(html).toContain('2027 – 2031')
    expect(html).toContain('Ant International')
    expect(html.match(/<li>/g)).toHaveLength(4)
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1)
    expect(html).toMatch(/id="job-tab-0"[^>]*aria-selected="true"/)
    expect(html).not.toMatch(/至今|id="work"|availability/)
  })

  it('shows every date under its team, newest on the left', () => {
    const timeline = [...html.matchAll(/class="job-name">([^<]+)<\/span><span class="job-period">([^<]+)</g)]
    expect(timeline.map(match => match.slice(1))).toEqual([
      ['Seed Robotics', '2025.05 – 2026.12'],
      ['WeChat Pay', '2024.08 – 2025.02'],
      ['Ant International', '2024.06 – 2024.08'],
      ['AI Lab', '2023.10 – 2024.06']
    ])
  })

  it('keeps only GitHub and X as external profile links', () => {
    const urls = [...html.matchAll(/<a [^>]*href="([^"#]+)"/g)].map(match => match[1])
    expect(urls).toEqual(['https://github.com/fengyxz', 'https://x.com/LvDanyu91571'])
    expect(html).not.toContain('@')
  })
})
