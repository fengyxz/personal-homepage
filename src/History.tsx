import { assetUrl } from './assets'
import { useState, useSyncExternalStore, type KeyboardEvent } from 'react'

type Locale = 'en' | 'zh'
type School = 'cityu' | 'ecnu' | 'zju'
type Company = 'bytedance' | 'wechat' | 'ant-international'
type Localized = Record<Locale, string>

const badgeIcons = {
  incoming: <><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" /></>,
  distinction: <path d="m8 1.4 2 4.2 4.6.6-3.3 3.3.8 4.6L8 12l-4.1 2.1.8-4.6-3.3-3.3L6 5.6Z" />,
  quit: <><circle cx="8" cy="8" r="6" /><path d="M5.4 8h5.2" /></>,
  graduate: <><circle cx="8" cy="6" r="4.6" /><path d="m5 9.6-1 5 4-2 4 2-1-5" /></>
}

const education: {
  name: string
  logo: School
  period: string
  program: Localized
  planned?: boolean
  status: Localized & { kind: keyof typeof badgeIcons }
}[] = [
  {
    name: 'City University of Hong Kong',
    logo: 'cityu',
    period: '2027 – 2031',
    planned: true,
    program: { zh: '计算机科学博士', en: 'PhD in Computer Science' },
    status: { kind: 'incoming', zh: '即将入学', en: 'Incoming' }
  },
  {
    name: 'City University of Hong Kong',
    logo: 'cityu',
    period: '2024.09 – 2025.06',
    program: { zh: '计算机科学硕士', en: 'MSc in Computer Science' },
    status: { kind: 'distinction', zh: '成绩优异', en: 'Distinction' }
  },
  {
    name: 'East China Normal University',
    logo: 'ecnu',
    period: '2023.09 – 2024.06',
    program: { zh: '软件工程硕士', en: 'Master’s in Software Engineering' },
    status: { kind: 'quit', zh: '退学', en: 'Quit' }
  },
  {
    name: 'Zhejiang University',
    logo: 'zju',
    period: '2019.09 – 2023.06',
    program: { zh: '应用生物科学学士', en: 'BSc in Applied Bioscience' },
    status: { kind: 'graduate', zh: '优秀毕业生', en: 'Outstanding Graduate' }
  }
]

const experience: {
  team: string
  employer: string
  logo: Company
  period: string
  role: Localized
  details: Localized
}[] = [
  {
    team: 'Seed Robotics',
    employer: 'ByteDance',
    logo: 'bytedance',
    period: '2025.05 – 2026.12',
    role: { zh: '软件开发工程师', en: 'Software Engineer' },
    details: {
      zh: '我负责搭建具身数据平台，并为机器人数据采集和模型评测开发了配套的基础设施。我还开发了 CLI 工具和 Agent Skills，帮助平台用户提高工作效率。',
      en: 'I built the robot data platform and the infrastructure for data collection and model evaluation. I also developed CLI tools and Agent Skills to help platform users work more efficiently.'
    }
  },
  {
    team: 'WeChat Pay',
    employer: 'Tencent',
    logo: 'wechat',
    period: '2024.08 – 2025.02',
    role: { zh: '软件开发实习生', en: 'Software Engineering Intern' },
    details: {
      zh: '参与微信支付海外站点的网络质量监测和跨境支付流程优化。',
      en: 'I worked on network monitoring and cross-border checkout at WeChat Pay.'
    }
  },
  {
    team: 'Ant International',
    employer: 'Ant International',
    logo: 'ant-international',
    period: '2024.06 – 2024.08',
    role: { zh: '前端开发实习生', en: 'Front-End Engineering Intern' },
    details: {
      zh: '参与蚂蚁国际支付平台的前端开发和海外站点性能优化。',
      en: 'I worked on the front end of the payments platform and improved performance on international sites.'
    }
  },
  {
    team: 'AI Lab',
    employer: 'ByteDance',
    logo: 'bytedance',
    period: '2023.10 – 2024.06',
    role: { zh: '前端开发实习生', en: 'Front-End Engineering Intern' },
    details: {
      zh: '参与火山写作和火山翻译浏览器插件的前端开发。',
      en: 'I worked on the front end of Writingo and the Volcano Translate browser extension.'
    }
  }
]

function Logo({ name, backdrop = false }: { name: School | Company, backdrop?: boolean }) {
  return (
    <span className={`${backdrop ? 'job-glow' : 'logo'} logo--${name}`} aria-hidden="true">
      <span>
        <img loading="lazy" fetchPriority="low" src={assetUrl(`logos/${name}.svg`)} alt="" />
      </span>
    </span>
  )
}

type SectionProps = { title: string, locale: Locale }

export function Education({ title, locale }: SectionProps) {
  return (
    <section className="history" id="education" aria-labelledby="education-title">
      <h2 id="education-title">{title}</h2>
      <ul>
        {education.map(entry => (
          <li key={entry.period}>
            <Logo name={entry.logo} />
            <h3>{entry.name}</h3>
            <p>{entry.program[locale]}</p>
            <span className="status" data-kind={entry.status.kind}>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {badgeIcons[entry.status.kind]}
              </svg>
              {entry.status[locale]}
            </span>
            <span className="period">
              {entry.period}
              {entry.planned && <small>{locale === 'zh' ? '（计划）' : ' (planned)'}</small>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

const narrowScreen = () => window.matchMedia('(max-width: 680px)')

function watchLayout(onChange: () => void) {
  const query = narrowScreen()
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function Experience({ title, locale }: SectionProps) {
  const vertical = useSyncExternalStore(watchLayout, () => narrowScreen().matches, () => false)
  const [{ selected, direction }, setSelection] = useState({ selected: 0, direction: 0 })
  const [collapsed, setCollapsed] = useState(false)

  function selectJob(index: number) {
    setCollapsed(false)
    setSelection(current => index === current.selected
      ? current
      : { selected: index, direction: Math.sign(index - current.selected) })
  }

  if (vertical) {
    return (
      <section className="history" id="experience" aria-labelledby="experience-title">
        <h2 id="experience-title">{title}</h2>
        <div className="job-list">
          {experience.map((job, index) => {
            const open = selected === index && !collapsed
            return (
              <div className={open ? 'job-row glass' : 'job-row'} key={job.team}>
                {open && <Logo name={job.logo} backdrop />}
                <button
                  type="button"
                  aria-controls={`job-panel-${index}`}
                  aria-expanded={open}
                  onClick={() => open ? setCollapsed(true) : selectJob(index)}
                >
                  <Logo name={job.logo} />
                  <span className="job-name">{job.team}</span>
                  <span className="job-period">{job.period}</span>
                </button>
                <div id={`job-panel-${index}`} hidden={!open}>
                  <h3>{job.employer} · {job.role[locale]}</h3>
                  <p>{job.details[locale]}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  function switchTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Partial<Record<string, number>> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: experience.length - 1
    }
    const tabIndex = destinations[event.key]
    if (tabIndex === undefined) return

    event.preventDefault()
    const next = (tabIndex + experience.length) % experience.length
    document.getElementById(`job-tab-${next}`)?.focus()
  }

  return (
    <section className="history" id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">{title}</h2>
      <div className="job-tabs" role="tablist" aria-label={title} data-selected={selected}>
        <span className="job-lens glass" aria-hidden="true">
          <Logo key={experience[selected].logo} name={experience[selected].logo} backdrop />
        </span>
        {experience.map((job, index) => (
          <button
            key={job.team}
            id={`job-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls={`job-panel-${index}`}
            tabIndex={selected === index ? 0 : -1}
            onPointerMove={event => {
              if (event.pointerType === 'mouse' && index !== selected) selectJob(index)
            }}
            onFocus={() => selectJob(index)}
            onClick={() => selectJob(index)}
            onKeyDown={event => switchTab(event, index)}
          >
            <Logo name={job.logo} />
            <span className="job-name">{job.team}</span>
            <span className="job-period">{job.period}</span>
            <span className="timeline-point" aria-hidden="true" />
          </button>
        ))}
        <span className="timeline-marker" aria-hidden="true" />
      </div>
      {experience.map((job, index) => (
        <div
          key={job.team}
          role="tabpanel"
          id={`job-panel-${index}`}
          aria-labelledby={`job-tab-${index}`}
          hidden={selected !== index}
          className="job-panel"
          data-direction={direction}
          tabIndex={0}
        >
          <h3>{job.employer} · {job.role[locale]}</h3>
          <p>{job.details[locale]}</p>
        </div>
      ))}
    </section>
  )
}
