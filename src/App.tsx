import { useEffect, useLayoutEffect, useState, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { assetUrl } from './assets'
import { Education, Experience } from './History'

type Locale = 'zh' | 'en'

const links = [
  { label: 'GitHub', href: 'https://github.com/fengyxz' },
  { label: 'X', href: 'https://x.com/LvDanyu91571' }
]

const copy = {
  zh: {
    nav: '页面目录',
    contact: '联系方式',
    profile: '简介',
    education: '教育经历',
    experience: '工作经历',
    locale: 'EN',
    switchLabel: 'Switch to English',
    name: '吕丹瑜',
    intro: [
      '我本科在浙江大学读应用生物科学，硕士在香港城市大学读计算机科学。读书期间，曾在字节跳动、蚂蚁国际和微信支付做过开发实习。',
      '第一份全职工作在字节跳动 Seed Robotics，负责从零搭建机器人数据平台，支持机器人数据采集和模型评测。',
      '2027 年 1 月，我会回到港城大攻读计算机科学博士学位，研究如何用大语言模型（LLM）设计和改进优化与决策算法。'
    ],
    description: '吕丹瑜，即将赴香港城市大学攻读计算机科学博士学位，关注大语言模型在优化与决策算法设计中的应用。曾负责字节跳动 Seed Robotics 的具身数据平台。'
  },
  en: {
    nav: 'Page navigation',
    contact: 'Contact',
    profile: 'About',
    education: 'Education',
    experience: 'Experience',
    locale: '中文',
    switchLabel: '切换至中文',
    name: 'Danyu LYU',
    intro: [
      'I studied applied bioscience at Zhejiang University and earned my master’s in computer science at City University of Hong Kong. During my studies, I interned as a software developer at ByteDance, Ant International, and WeChat Pay.',
      'My first full-time job was at ByteDance Seed Robotics, where I built a robot data platform from scratch to support robot data collection and model evaluation.',
      'In January 2027, I’ll return to CityU for a PhD in computer science. My research will focus on using large language models (LLMs) to design and improve algorithms for optimization and decision-making.'
    ],
    description: 'Danyu LYU, incoming computer science PhD student at City University of Hong Kong. Interested in using LLMs to design algorithms for optimization and decision-making.'
  }
} as const

function tiltPortrait(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return

  const frame = event.currentTarget
  const bounds = frame.getBoundingClientRect()
  const x = (event.clientX - bounds.left) / bounds.width - 0.5
  const y = (event.clientY - bounds.top) / bounds.height - 0.5
  frame.style.setProperty('--tilt-x', `${-y * 8}deg`)
  frame.style.setProperty('--tilt-y', `${x * 10}deg`)
}

const sections = ['profile', 'education', 'experience'] as const
type Section = typeof sections[number]

function useCurrentSection() {
  const [current, setCurrent] = useState<Section>('profile')

  useEffect(() => {
    const education = document.getElementById('education')!
    const experience = document.getElementById('experience')!
    function update() {
      const { scrollHeight, clientHeight } = document.documentElement
      const end = scrollHeight - clientHeight
      const atBottom = window.scrollY >= end - 1
      const target = window.location.hash.slice(1)
      const educationTop = education.getBoundingClientRect().top
      const experienceTop = experience.getBoundingClientRect().top
      // On tall screens two section links can land at the same scroll position.
      if (atBottom && target === 'education' && educationTop >= 88) {
        setCurrent('education')
      } else if (end <= 1) {
        setCurrent(sections.find(id => id === target) ?? 'profile')
      } else if (atBottom || (educationTop < 88 && experienceTop < clientHeight * .55)) {
        setCurrent('experience')
      } else {
        const threshold = Math.min(clientHeight * .4, 320)
        setCurrent(window.scrollY > 0 && educationTop <= threshold ? 'education' : 'profile')
      }
    }
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])

  // During an anchor scroll, the indicator should skip intermediate sections.
  const [destination, setDestination] = useState<Section | null>(null)
  useEffect(() => {
    if (!destination) return
    let timer: number
    function settle() {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setDestination(null), 120)
    }
    settle()
    window.addEventListener('scroll', settle, { passive: true })
    return () => {
      window.removeEventListener('scroll', settle)
      window.clearTimeout(timer)
    }
  }, [destination])

  return { current: destination ?? current, setDestination }
}

function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const { current, setDestination } = useCurrentSection()
  const t = copy[locale]

  function switchLanguage() {
    const change = () => {
      const section = document.getElementById(current)
      const before = section?.getBoundingClientRect().top
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      flushSync(() => setLocale(previous => previous === 'zh' ? 'en' : 'zh'))
      if (atEnd) {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
      } else if (current !== 'profile' && section && before !== undefined) {
        window.scrollBy({ top: section.getBoundingClientRect().top - before, behavior: 'instant' })
      }
    }

    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(change)
    } else {
      change()
    }
  }

  useLayoutEffect(() => {
    document.title = t.name
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.description)
  }, [locale, t])

  return (
    <>
      <header className="top-nav">
        <div className="top-nav__inner">
          <nav aria-label={t.nav}>
            <div className="nav-sections glass" data-current={current}>
              {sections.map(id => (
                <a key={id} href={`#${id}`} onClick={() => setDestination(id)} aria-current={current === id ? 'location' : undefined}>
                  {t[id]}
                </a>
              ))}
            </div>
            <button
              className="glass"
              type="button"
              aria-label={t.switchLabel}
              onClick={switchLanguage}
            >
              {t.locale}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <section className="profile" id="profile" aria-labelledby="name">
          <div className="portrait-frame" onPointerMove={tiltPortrait}>
            <img className="portrait" fetchPriority="high" src={assetUrl('images/profile.webp')} alt={t.name} />
          </div>
          <nav className="social" aria-label={t.contact}>
            {links.map(link => (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
          <div className="identity">
            <h1 id="name">{t.name}</h1>
          </div>
          <div className="bio">
            {t.intro.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </section>

        <Education title={t.education} locale={locale} />
        <Experience title={t.experience} locale={locale} />
      </main>
      <footer>
        <span>© {new Date().getFullYear()}</span>
        <a href="#profile" onClick={() => setDestination('profile')}>{locale === 'zh' ? '返回顶部' : 'Back to top'} <span aria-hidden="true">↑</span></a>
      </footer>
    </>
  )
}

export default App
