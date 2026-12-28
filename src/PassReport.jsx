import { useReport } from './hooks/useReport.js'
import './styles/report.css'

// Worst first, in fewer words than Caltrans uses.
const statuses = {
  closed: 'Closed',
  held: 'Traffic held or escorted',
  chains: 'Chains required',
  trucks: 'Truck and trailer rules',
  open: 'Open',
  unknown: 'Not reported',
}
const chains = { 'R-1': 'Chains or snow tires', 'R-2': 'Chains, or 4WD with snow tires' }
const order = Object.keys(statuses)

const pacific = (time) =>
  new Date(time).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export default function PassReport({ project, pager }) {
  const report = useReport(project.report)

  return (
    <article className="panel report">
      <div className="words">
        <h2>{project.title}</h2>
        <p>{project.text}</p>
        {report === undefined && <p className="fine wait">Loading the latest report…</p>}
        {report && <Score counts={report.forecast_outcomes} />}
        {report && <Passes passes={report.passes} />}
        {report === null && <p className="fine">The report can’t be reached right now.</p>}
        <div className="foot">
          {pager}
          <p className="fine">
            {report && <span>As of {pacific(report.generated_at)} PT</span>}
            <a href={project.code} target="_blank" rel="noreferrer">
              See the code
            </a>
          </p>
        </div>
      </div>
    </article>
  )
}

// The pipeline names four outcomes: 'hit', 'correct quiet day', 'miss', and 'false alarm'.
function Score({ counts }) {
  const { hit = 0, 'correct quiet day': quiet = 0, miss = 0, 'false alarm': alarm = 0 } = counts
  const right = hit + quiet
  const total = right + miss + alarm
  if (!total) return null

  return (
    <>
      <p className="score">
        {right} of {total} right
      </p>
      <div className="bar" aria-hidden="true">
        {right > 0 && <i className="right" style={{ flexGrow: right }} />}
        {miss > 0 && <i className="miss" style={{ flexGrow: miss }} />}
        {alarm > 0 && <i className="alarm" style={{ flexGrow: alarm }} />}
      </div>
      <ul className="key">
        <li className="right">{right} right</li>
        <li className="miss">{miss} missed</li>
        <li className="alarm">
          {alarm} false {alarm === 1 ? 'alarm' : 'alarms'}
        </li>
      </ul>
    </>
  )
}

const worstFirst = (passes) => passes.toSorted((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
const statusOf = (pass) => chains[pass.status] ?? statuses[pass.category] ?? statuses.unknown
const snowOf = (pass) => pass.snow_next_24h_in?.toFixed(1) ?? 'n/a'

/** Grouped by status, which keeps the card as narrow as the other projects. */
function Passes({ passes }) {
  const groups = Object.entries(Object.groupBy(worstFirst(passes), statusOf))

  return (
    <>
      <p className="fine">Last known status and next 24 h snow (inches)</p>
      <dl>
        {groups.map(([status, members]) => (
          <div key={status}>
            <dt className={members[0].category}>{status}</dt>
            {members.map((pass) => (
              <dd key={pass.pass_id}>
                {pass.pass_name.replace(/ (Pass|Summit)$/, '')} <span>{snowOf(pass)}</span>
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </>
  )
}
