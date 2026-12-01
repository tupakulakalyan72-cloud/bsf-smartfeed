import React, { useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3,
  CheckCircle2, ChevronDown, CircleHelp, Cpu, Download, FlaskConical,
  Gauge, Leaf, LayoutDashboard, ListChecks, Menu, Microscope, Plus,
  RefreshCw, Search, Settings, ShieldCheck, Sprout, Thermometer,
  Trash2, Wifi, WifiOff, Weight, Droplets, X
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis, BarChart, Bar
} from 'recharts'

const nav = [
  ['Dashboard', LayoutDashboard], ['Food Waste Analysis', FlaskConical],
  ['Standardisation', Sprout], ['Batch Management', ListChecks],
  ['Analytics', BarChart3], ['Quality Control', ShieldCheck],
  ['IoT System', Cpu], ['Future Scope', Microscope]
]

const initialBatches = [
  { id: 'BSF-001', date: '2026-12-01 09:15', weight: 12.4, temp: 27.8, moisture: 68, ph: 6.4, status: 'ACCEPT', action: 'Ready for processing' },
  { id: 'BSF-002', date: '2026-12-01 08:40', weight: 8.2, temp: 31.2, moisture: 79, ph: 6.1, status: 'ADJUST', action: 'Review moisture and temperature' },
  { id: 'BSF-003', date: '2026-11-30 16:20', weight: 5.6, temp: 29.1, moisture: 62, ph: 5.2, status: 'REJECT', action: 'Inspect acidity and possible contamination' },
  { id: 'BSF-004', date: '2026-11-30 14:05', weight: 10.0, temp: 26.9, moisture: 66, ph: 6.7, status: 'ACCEPT', action: 'Ready for processing' }
]

const trendData = [
  { time: '08:00', temp: 26.1, moisture: 64, ph: 6.3, weight: 6.4 },
  { time: '09:00', temp: 26.8, moisture: 66, ph: 6.4, weight: 8.1 },
  { time: '10:00', temp: 27.2, moisture: 67, ph: 6.5, weight: 9.6 },
  { time: '11:00', temp: 27.8, moisture: 68, ph: 6.4, weight: 12.4 },
  { time: '12:00', temp: 28.0, moisture: 69, ph: 6.5, weight: 13.1 },
  { time: '13:00', temp: 27.6, moisture: 68, ph: 6.4, weight: 12.8 }
]

const blendDefault = [
  { name: 'Fruit & vegetable waste', pct: 45, color: '#4c9b72' },
  { name: 'Brewery spent grain', pct: 30, color: '#d6a85d' },
  { name: 'Protein-rich waste', pct: 25, color: '#8c78c7' }
]

function Status({ value }) {
  return <span className={`status status-${value.toLowerCase()}`}>{value}</span>
}

function Metric({ title, value, unit, icon: Icon, trend, sub }) {
  return <div className="metric card">
    <div className="metric-top"><span>{title}</span><span className="metric-icon"><Icon size={18}/></span></div>
    <div className="metric-value">{value}<small>{unit}</small></div>
    <div className="metric-bottom"><span className="trend"><ArrowUpRight size={14}/>{trend}</span><span>{sub}</span></div>
  </div>
}

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [batches, setBatches] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bsf-batches')) || initialBatches } catch { return initialBatches }
  })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [inputs, setInputs] = useState({ temp: '27.8', moisture: '68', ph: '6.4', weight: '12.4' })
  const [result, setResult] = useState(null)
  const [blend, setBlend] = useState(blendDefault)
  const [totalWeight, setTotalWeight] = useState('10')
  const [toast, setToast] = useState('')

  const showToast = (message) => { setToast(message); setTimeout(() => setToast(''), 2600) }

  const saveBatches = (next) => {
    setBatches(next)
    localStorage.setItem('bsf-batches', JSON.stringify(next))
  }

  const classify = () => {
    const t = Number(inputs.temp), m = Number(inputs.moisture), p = Number(inputs.ph), w = Number(inputs.weight)
    if (![t,m,p,w].every(Number.isFinite) || w <= 0) {
      setResult({ status: 'REJECT', reason: 'Please enter valid sensor values and a weight greater than zero.', action: 'Correct the input values and analyze again.' })
      return
    }
    // Demo rule set only. Replace with validated process ranges or a trained ML model.
    let status = 'ACCEPT', reason = 'Demo readings fall within the configured demonstration ranges.', action = 'Review the batch and proceed only after your process checks.'
    if (p < 5.5 || p > 8.5 || t > 40) {
      status = 'REJECT'; reason = 'A demo safety flag was triggered by pH or temperature.'; action = 'Hold the batch and inspect it using your approved safety procedure.'
    } else if (m < 55 || m > 75 || t < 20 || t > 35 || p < 5.8 || p > 7.8) {
      status = 'ADJUST'; reason = 'One or more readings are outside the demonstration target range.'; action = 'Adjust or re-check the feedstock, then measure again.'
    }
    const r = { status, reason, action }
    setResult(r)
    const batch = {
      id: `BSF-${String(Date.now()).slice(-6)}`,
      date: new Date().toLocaleString(),
      weight: w, temp: t, moisture: m, ph: p, status, action
    }
    saveBatches([batch, ...batches])
    showToast('Analysis saved as a batch')
  }

  const filteredBatches = batches.filter(b =>
    (filter === 'ALL' || b.status === filter) &&
    b.id.toLowerCase().includes(search.toLowerCase())
  )

  const distribution = [
    { name: 'ACCEPT', value: batches.filter(b => b.status === 'ACCEPT').length, color: '#4c9b72' },
    { name: 'ADJUST', value: batches.filter(b => b.status === 'ADJUST').length, color: '#d6a85d' },
    { name: 'REJECT', value: batches.filter(b => b.status === 'REJECT').length, color: '#d66b6b' }
  ]

  const exportCSV = () => {
    const rows = [['Batch ID','Date','Weight kg','Temperature C','Moisture %','pH','Status','Action'], ...batches.map(b => [b.id,b.date,b.weight,b.temp,b.moisture,b.ph,b.status,b.action])]
    const csv = rows.map(row => row.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'bsf-batches.csv'; a.click(); URL.revokeObjectURL(url)
  }

  const totalPct = blend.reduce((sum, item) => sum + Number(item.pct || 0), 0)
  const weightCalc = blend.map(item => ({ ...item, kg: Number(totalWeight || 0) * Number(item.pct || 0) / 100 }))

  const pageTitle = page === 'Dashboard' ? 'Production overview' : page
  const pageSubtitle = page === 'Dashboard'
    ? 'Monitor feedstock quality and batch readiness.'
    : 'BSF SmartFeed · Project monitoring and control'

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Leaf size={22}/></div><div><b>BSF SmartFeed</b><small>SMART ORGANIC SYSTEMS</small></div><button className="close-nav" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace"><span className="workspace-dot"></span><div><b>Production Unit 01</b><small>Demo environment</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([label, Icon]) => <button key={label} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => {setPage(label); setMobileNav(false)}}><Icon size={18}/><span>{label}</span>{label === 'Food Waste Analysis' && <span className="nav-new">NEW</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Project demo</b><p>Sensor values are simulated. Connect ESP32 for live readings.</p><button onClick={() => setPage('IoT System')}>View system <span>→</span></button></div><div className="profile"><div className="avatar">BS</div><div><b>BSF Project</b><small>Student prototype</small></div><Settings size={17}/></div></div>
    </aside>

    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}></div>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">BSF SmartFeed <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="demo-pill"><span></span> DEMO MODE</div><div className="top-avatar">BS</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">BSF LARVAE PRODUCTION PROGRAM</div><h1>{pageTitle}</h1><p>{pageSubtitle}</p></div><div className="heading-actions"><button className="btn btn-light" onClick={() => showToast('Demo data refreshed')}><RefreshCw size={16}/> Refresh</button><button className="btn btn-primary" onClick={() => {setPage('Food Waste Analysis'); setResult(null)}}><Plus size={16}/> New analysis</button></div></div>
        {page === 'Dashboard' && <Dashboard batches={batches} distribution={distribution} setPage={setPage}/>}
        {page === 'Food Waste Analysis' && <Analysis inputs={inputs} setInputs={setInputs} result={result} classify={classify}/>}
        {page === 'Standardisation' && <Standardisation blend={blend} setBlend={setBlend} totalWeight={totalWeight} setTotalWeight={setTotalWeight} totalPct={totalPct} weightCalc={weightCalc}/>}
        {page === 'Batch Management' && <BatchManagement batches={filteredBatches} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} exportCSV={exportCSV} remove={(id) => saveBatches(batches.filter(b => b.id !== id))}/>}
        {page === 'Analytics' && <Analytics batches={batches} distribution={distribution}/>}
        {page === 'Quality Control' && <QualityControl/>}
        {page === 'IoT System' && <IoTSystem/>}
        {page === 'Future Scope' && <FutureScope/>}
        <footer className="footer"><span>BSF SmartFeed <b>·</b> Project prototype</span><span>Built for sustainable organic waste management</span></footer>
      </div>
    </main>
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function Dashboard({ batches, distribution, setPage }) {
  const latest = batches[0] || initialBatches[0]
  return <>
    <div className="demo-banner"><div className="banner-icon"><Activity size={18}/></div><div><b>Demo sensor data is active</b><p>Dashboard values are sample readings for presentation. Real ESP32 integration is not connected.</p></div><span className="banner-tag">SIMULATED</span></div>
    <div className="section-title"><div><h2>Sensor overview</h2><p>Latest feedstock measurements</p></div><div className="connected"><span></span> ESP32 demo connected</div></div>
    <div className="metrics-grid">
      <Metric title="Temperature" value={latest.temp} unit="°C" icon={Thermometer} trend="+1.2%" sub="vs. previous reading"/>
      <Metric title="Moisture" value={latest.moisture} unit="%" icon={Droplets} trend="+2.4%" sub="vs. previous reading"/>
      <Metric title="pH level" value={latest.ph} unit="" icon={Gauge} trend="Stable" sub="vs. previous reading"/>
      <Metric title="Feedstock weight" value={latest.weight} unit="kg" icon={Weight} trend="+8.6%" sub="batch weight"/>
    </div>
    <div className="dashboard-grid">
      <div className="card chart-card"><div className="card-head"><div><h3>Feedstock monitoring</h3><p>Sample sensor trends throughout the day</p></div><select defaultValue="today"><option value="today">Today</option><option>Last 7 days</option></select></div><div className="chart-legend"><span><i className="legend-green"></i>Temperature</span><span><i className="legend-gold"></i>Moisture</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData}><defs><linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4c9b72" stopOpacity={0.2}/><stop offset="100%" stopColor="#4c9b72" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1ed"/><XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#8b968e'}}/><YAxis axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#8b968e'}}/><Tooltip/><Area type="monotone" dataKey="temp" name="Temperature °C" stroke="#4c9b72" fill="url(#tempFill)" strokeWidth={2.5}/><Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#d6a85d" fill="none" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></div></div>
      <div className="card classification-card"><div className="card-head"><div><h3>Latest batch decision</h3><p>Demo classification output</p></div><span className="tiny-live"><span></span> Latest</span></div><div className="decision-circle"><div className="decision-inner"><span>STATUS</span><b>{latest.status}</b><small>Demo result</small></div></div><div className="decision-note"><CheckCircle2 size={17}/><span>{latest.action}</span></div><button className="btn btn-primary full" onClick={() => setPage('Food Waste Analysis')}>Analyze new batch <span>→</span></button></div>
    </div>
    <div className="section-title section-title-spaced"><div><h2>Batch activity</h2><p>Recent food waste analysis records</p></div><button className="text-button" onClick={() => setPage('Batch Management')}>View all batches →</button></div>
    <BatchTable batches={batches.slice(0,4)} compact/>
    <div className="bottom-grid"><div className="card small-chart"><div className="card-head"><div><h3>Batch decisions</h3><p>Current stored records</p></div></div><div className="pie-wrap"><ResponsiveContainer width="100%" height={150}><PieChart><Pie data={distribution} dataKey="value" nameKey="name" innerRadius={45} outerRadius={65} paddingAngle={4}>{distribution.map((d,i)=><Cell key={i} fill={d.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="pie-center"><b>{distribution.reduce((s,d)=>s+d.value,0)}</b><span>Batches</span></div></div><div className="decision-legend">{distribution.map(d=><div key={d.name}><i style={{background:d.color}}></i>{d.name}<b>{d.value}</b></div>)}</div></div><div className="card quick-actions"><div className="card-head"><div><h3>Quick actions</h3><p>Common project tasks</p></div></div><button onClick={() => setPage('Food Waste Analysis')}><span className="quick-icon"><FlaskConical size={18}/></span><span><b>Analyze food waste</b><small>Check a new feedstock batch</small></span><span className="quick-arrow">→</span></button><button onClick={() => setPage('Standardisation')}><span className="quick-icon gold"><Sprout size={18}/></span><span><b>Standardise blend</b><small>Calculate ingredient proportions</small></span><span className="quick-arrow">→</span></button><button onClick={() => setPage('IoT System')}><span className="quick-icon purple"><Cpu size={18}/></span><span><b>IoT system overview</b><small>Review sensors and data flow</small></span><span className="quick-arrow">→</span></button></div></div>
  </>
}

function Analysis({ inputs, setInputs, result, classify }) {
  return <div className="analysis-layout"><div className="card form-card"><div className="card-head"><div><h3>Feedstock sensor inputs</h3><p>Enter readings from your sensors or use demo values.</p></div><span className="demo-tag">DEMO MODEL</span></div><div className="input-grid">{[['temp','Temperature','°C'],['moisture','Moisture','%'],['ph','pH level','pH'],['weight','Waste weight','kg']].map(([key,label,unit])=><label className="field" key={key}><span>{label}</span><div className="input-with-unit"><input type="number" step="any" value={inputs[key]} onChange={e=>setInputs({...inputs,[key]:e.target.value})}/><small>{unit}</small></div></label>)}</div><div className="form-note"><AlertTriangle size={16}/><p>Demo classification rules are illustrative only and are not validated feed-safety thresholds.</p></div><button className="btn btn-primary full analyze-btn" onClick={classify}><Activity size={17}/> Analyze food waste</button></div><div className="card result-card"><div className="card-head"><div><h3>Analysis result</h3><p>Decision support for this batch</p></div></div>{result ? <><div className={`result-status result-${result.status.toLowerCase()}`}><div className="result-status-icon">{result.status === 'ACCEPT' ? <CheckCircle2/> : result.status === 'ADJUST' ? <AlertTriangle/> : <X/>}</div><div><span>Classification</span><b>{result.status}</b></div></div><div className="result-detail"><b>Reason</b><p>{result.reason}</p></div><div className="result-detail"><b>Recommended action</b><p>{result.action}</p></div><div className="result-disclaimer">This is a demonstration result, not a validated ML prediction.</div></> : <div className="result-empty"><div><FlaskConical size={27}/></div><b>Waiting for analysis</b><p>Enter your readings and select Analyze Food Waste to view the demo result.</p></div>}</div></div>
}

function Standardisation({ blend, setBlend, totalWeight, setTotalWeight, totalPct, weightCalc }) {
  return <div className="standard-grid"><div className="card blend-card"><div className="card-head"><div><h3>Standard food waste blend</h3><p>Illustrative recipe from the project report</p></div><span className="demo-tag">EDITABLE</span></div><div className="blend-list">{blend.map((item,i)=><div className="blend-row" key={item.name}><span className="blend-dot" style={{background:item.color}}></span><div className="blend-name"><b>{item.name}</b><small>Ingredient {i+1}</small></div><div className="pct-input"><input type="number" min="0" max="100" value={item.pct} onChange={e=>setBlend(blend.map((b,j)=>j===i?{...b,pct:e.target.value}:b))}/><span>%</span></div></div>)}</div><div className={`total-pct ${totalPct===100?'good':'warning'}`}><span>Total composition</span><b>{totalPct}% {totalPct===100?'✓':'· Must equal 100%'}</b></div><p className="muted-small">The report identifies this as an illustrative blend. Adjust the ratio for your facility and validated process.</p></div><div className="card calculator-card"><div className="card-head"><div><h3>Blend weight calculator</h3><p>Calculate ingredient weights</p></div></div><label className="field"><span>Total batch weight</span><div className="input-with-unit"><input type="number" min="0" value={totalWeight} onChange={e=>setTotalWeight(e.target.value)}/><small>kg</small></div></label><div className="calc-result">{weightCalc.map(item=><div key={item.name}><span><i style={{background:item.color}}></i>{item.name}</span><b>{Number(item.kg).toFixed(2)} kg</b></div>)}</div><div className="calc-total"><span>Calculated total</span><b>{Number(totalWeight||0).toFixed(2)} kg</b></div>{totalPct!==100&&<div className="form-note"><AlertTriangle size={15}/><p>Blend total is {totalPct}%. Set composition to 100% for a balanced calculation.</p></div>}</div></div>
}

function BatchManagement({ batches, search, setSearch, filter, setFilter, exportCSV, remove }) {
  return <><div className="card table-card"><div className="card-head"><div><h3>Batch records</h3><p>Stored analyses from this browser</p></div><button className="btn btn-light" onClick={exportCSV}><Download size={16}/> Export CSV</button></div><div className="table-tools"><div className="search-box"><Search size={16}/><input placeholder="Search batch ID..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">All decisions</option><option>ACCEPT</option><option>ADJUST</option><option>REJECT</option></select></div><BatchTable batches={batches} remove={remove}/></div><p className="muted-small">Batch data is saved in your browser's localStorage. It is not a shared cloud database.</p></>
}

function BatchTable({ batches, remove, compact=false }) {
  return <div className="table-scroll"><table><thead><tr><th>Batch ID</th><th>Date & time</th><th>Weight</th><th>Temp.</th><th>Moisture</th><th>pH</th><th>Decision</th>{!compact&&<th>Action</th>}</tr></thead><tbody>{batches.length ? batches.map(b=><tr key={b.id}><td><b className="batch-id">{b.id}</b></td><td>{b.date}</td><td>{Number(b.weight).toFixed(1)} kg</td><td>{b.temp}°C</td><td>{b.moisture}%</td><td>{b.ph}</td><td><Status value={b.status}/></td>{!compact&&<td><button className="icon-button danger" title="Delete batch" onClick={()=>remove(b.id)}><Trash2 size={15}/></button></td>}</tr>) : <tr><td colSpan={compact?7:8} className="empty-cell">No batches match your search.</td></tr>}</tbody></table></div>
}

function Analytics({ batches, distribution }) {
  return <><div className="metrics-grid analytics-metrics"><Metric title="Total batches" value={batches.length} unit="" icon={ListChecks} trend="Records" sub="stored in this browser"/><Metric title="Accepted" value={distribution[0].value} unit="" icon={CheckCircle2} trend="Decision" sub="demo classifications"/><Metric title="Needs adjustment" value={distribution[1].value} unit="" icon={AlertTriangle} trend="Decision" sub="demo classifications"/><Metric title="Rejected" value={distribution[2].value} unit="" icon={ShieldCheck} trend="Decision" sub="demo classifications"/></div><div className="card chart-card"><div className="card-head"><div><h3>Sensor trends</h3><p>Sample data for demonstration only</p></div></div><div className="chart large-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1ed"/><XAxis dataKey="time" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Area dataKey="temp" name="Temperature °C" stroke="#4c9b72" fill="#4c9b72" fillOpacity={0.12}/><Area dataKey="moisture" name="Moisture %" stroke="#d6a85d" fill="#d6a85d" fillOpacity={0.08}/></AreaChart></ResponsiveContainer></div></div><div className="card chart-card"><div className="card-head"><div><h3>Batch decision distribution</h3><p>Current locally saved batch records</p></div></div><div className="chart large-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={distribution}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1ed"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis allowDecimals={false} axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="value" radius={[7,7,0,0]}>{distribution.map((d,i)=><Cell key={i} fill={d.color}/>)}</Bar></BarChart></ResponsiveContainer></div></div></>
}

function QualityControl() {
  const items = [
    ['Sensor accuracy','Compare sensor readings with reference measurements.','Reference comparison pending'],
    ['Model performance','Evaluate classification using labelled batches.','Test dataset not added'],
    ['Batch consistency','Check accepted batches against configured targets.','Target ranges require validation'],
    ['Decision tracking','Record measurements, decisions and timestamps.','Local demo records enabled']
  ]
  return <div className="quality-grid">{items.map((item,i)=><div className="card quality-card" key={item[0]}><div className="quality-icon">{[<Thermometer/>,<BarChart3/>,<ShieldCheck/>,<ListChecks/>][i]}</div><h3>{item[0]}</h3><p>{item[1]}</p><div className="quality-status"><span></span>{item[2]}</div></div>)}<div className="card quality-note"><AlertTriangle size={18}/><div><b>Validation note</b><p>No real sensor calibration or trained-model performance results are included in this demo. Add measured data before reporting accuracy or scientific conclusions.</p></div></div></div>
}

function IoTSystem() {
  const steps = [
    ['01','Food waste','Organic input collected for inspection',Leaf],
    ['02','Sensor array','Temperature · moisture · pH · load cell',Activity],
    ['03','ESP32','Collects and transmits sensor readings',Cpu],
    ['04','ML decision','Decision Tree / Random Forest concept',BarChart3],
    ['05','Dashboard','Monitoring, records and recommendations',LayoutDashboard],
    ['06','BSF unit','Feedstock approved for production checks',Sprout]
  ]
  return <div className="card system-card"><div className="card-head"><div><h3>Proposed system workflow</h3><p>Architecture described in the project report</p></div><span className="demo-tag">PROTOTYPE</span></div><div className="system-flow">{steps.map(([num,title,desc,Icon],i)=><React.Fragment key={num}><div className="system-step"><div className="system-step-icon"><Icon size={22}/></div><span>{num}</span><b>{title}</b><p>{desc}</p></div>{i<steps.length-1&&<div className="flow-arrow">→</div>}</React.Fragment>)}</div><div className="sensor-cards">{[['Temperature sensor','Waste temperature',Thermometer],['Moisture sensor','Moisture content',Droplets],['pH sensor','Acidity / alkalinity',Gauge],['Load cell','Waste weight',Weight]].map(([a,b,I])=><div key={a}><I size={18}/><b>{a}</b><span>{b}</span></div>)}</div><div className="form-note"><Wifi size={16}/><p>Hardware status is simulated in this prototype. Connect your ESP32 firmware and data endpoint to enable real sensor readings.</p></div></div>
}

function FutureScope() {
  const features = [
    ['Automated mixing','Automatically adjust ingredient proportions based on batch measurements.',Sprout],
    ['Cloud analytics','Monitor production data across multiple units and locations.',BarChart3],
    ['Computer vision','Explore image-based waste identification and sorting.',Microscope],
    ['Pilot testing','Validate sensor accuracy and model performance using real batches.',ShieldCheck],
    ['Scalable production','Extend the process toward larger commercial BSF facilities.',Activity],
    ['Improved ML','Train and evaluate models with quality-labelled feedstock data.',Cpu]
  ]
  return <div className="future-grid">{features.map(([title,desc,Icon])=><div className="card future-card" key={title}><div className="future-icon"><Icon size={21}/></div><h3>{title}</h3><p>{desc}</p><span>FUTURE DEVELOPMENT</span></div>)}</div>
}
