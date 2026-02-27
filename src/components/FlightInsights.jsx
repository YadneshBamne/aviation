import React, { useMemo } from 'react'
import { Card } from './ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Activity, Plane, TrendingUp, TrendingDown, Globe2, Gauge, AlertCircle, MapPin, Wind, Zap } from 'lucide-react'

/* ─── Design Tokens ────────────────────────────────────────────────────── */
const T = {
  bg0:       '#080808',
  bg1:       '#0f0f0f',
  bg2:       '#161616',
  bg3:       '#1e1e1e',
  border:    'rgba(255,255,255,0.06)',
  borderMd:  'rgba(255,255,255,0.10)',
  text:      '#f0f0f0',
  textMd:    'rgba(255,255,255,0.55)',
  textSm:    'rgba(255,255,255,0.30)',
  blue:      '#4a9eff',
  blueD:     'rgba(74,158,255,0.12)',
  green:     '#34d399',
  greenD:    'rgba(52,211,153,0.12)',
  amber:     '#fbbf24',
  amberD:    'rgba(251,191,36,0.12)',
  red:       '#f87171',
  purple:    '#a78bfa',
}

const CHART_COLORS = ['#4a9eff','#a78bfa','#34d399','#fbbf24','#f87171','#06b6d4','#f97316','#6366f1']

/* ─── Global Styles (injected once) ────────────────────────────────────── */
const GLOBAL_CSS = `

  .fi-root * { box-sizing: border-box; }

  .fi-root {
    font-family: 'Syne', sans-serif;
    background: ${T.bg0};
    color: ${T.text};
    min-height: 100vh;
    padding: 28px;
  }

  /* ── Card ── */
  .fi-card {
    background: ${T.bg1};
    border: 1px solid ${T.border};
    border-radius: 14px;
    overflow: hidden;
  }
  .fi-card-body { padding: 20px; }
  .fi-inner {
    background: ${T.bg2};
    border: 1px solid ${T.border};
    border-radius: 10px;
    padding: 16px;
  }

  /* ── Stat Card ── */
  .fi-stat {
    background: ${T.bg1};
    border: 1px solid ${T.border};
    border-radius: 14px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: border-color 0.2s, background 0.2s;
    position: relative;
    overflow: hidden;
  }
  .fi-stat::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
  }
  .fi-stat:hover { border-color: ${T.borderMd}; background: ${T.bg2}; }

  .fi-stat-icon {
    width: 36px; height: 36px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
  }
  .fi-stat-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${T.textSm};
  }
  .fi-stat-value {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1;
    color: ${T.text};
  }
  .fi-stat-sub {
    font-size: 11px;
    color: ${T.textMd};
    font-family: 'JetBrains Mono', monospace;
  }

  /* ── Section Header ── */
  .fi-section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
  }
  .fi-section-icon {
    width: 32px; height: 32px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
  }
  .fi-section-title {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: ${T.text};
  }
  .fi-section-sub {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: ${T.textSm};
    margin-top: 1px;
  }

  /* ── Grid Layouts ── */
  .fi-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .fi-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .fi-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

  @media (max-width: 1100px) { .fi-grid-4 { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 900px)  { .fi-grid-3 { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 700px)  { .fi-grid-2, .fi-grid-3, .fi-grid-4 { grid-template-columns: 1fr; } }

  /* ── Status pill ── */
  .fi-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 20px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .fi-pill-green { background: ${T.greenD}; color: ${T.green}; }
  .fi-pill-blue  { background: ${T.blueD};  color: ${T.blue};  }
  .fi-pill-amber { background: ${T.amberD}; color: ${T.amber}; }

  /* ── Progress bar ── */
  .fi-bar-track {
    height: 4px;
    background: ${T.bg3};
    border-radius: 2px;
    overflow: hidden;
  }
  .fi-bar-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.6s ease;
  }

  /* ── Flight row ── */
  .fi-flight-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    background: ${T.bg2};
    border: 1px solid ${T.border};
    transition: border-color 0.15s, background 0.15s;
  }
  .fi-flight-row:hover { border-color: ${T.borderMd}; background: ${T.bg3}; }

  .fi-rank {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    color: ${T.textSm};
    width: 18px;
    text-align: center;
  }
  .fi-callsign {
    flex: 1;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 600;
    color: ${T.text};
  }
  .fi-country-tag {
    font-size: 10px;
    color: ${T.textMd};
    font-family: 'JetBrains Mono', monospace;
  }
  .fi-metric {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 600;
    text-align: right;
  }
  .fi-metric-sub {
    font-family: 'JetBrains Mono', monospace;
    font-size: 9px;
    color: ${T.textSm};
    text-align: right;
  }

  /* ── Country card ── */
  .fi-country-card {
    background: ${T.bg2};
    border: 1px solid ${T.border};
    border-radius: 10px;
    padding: 14px 16px;
    transition: border-color 0.15s;
  }
  .fi-country-card:hover { border-color: ${T.borderMd}; }
  .fi-country-name {
    font-size: 13px;
    font-weight: 700;
    color: ${T.text};
    margin-bottom: 10px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .fi-country-stats {
    display: flex;
    gap: 8px;
  }
  .fi-country-stat {
    flex: 1;
    background: ${T.bg3};
    border-radius: 6px;
    padding: 8px;
    text-align: center;
  }
  .fi-country-stat-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    font-weight: 700;
    color: ${T.text};
  }
  .fi-country-stat-lbl {
    font-family: 'JetBrains Mono', monospace;
    font-size: 8px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${T.textSm};
    margin-top: 2px;
  }

  /* ── Divider ── */
  .fi-divider {
    height: 1px;
    background: ${T.border};
    margin: 20px 0;
  }

  /* ── Activity bar ── */
  .fi-activity {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .fi-activity-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: ${T.textMd};
    width: 65px;
    flex-shrink: 0;
  }
  .fi-activity-bar {
    flex: 1;
    height: 6px;
    background: ${T.bg3};
    border-radius: 3px;
    overflow: hidden;
  }
  .fi-activity-fill {
    height: 100%;
    border-radius: 3px;
  }
  .fi-activity-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    color: ${T.text};
    width: 36px;
    text-align: right;
    flex-shrink: 0;
  }

  /* ── Empty state ── */
  .fi-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 48px;
    color: ${T.textSm};
    font-size: 13px;
  }

  /* ── Chart overrides ── */
  .recharts-tooltip-wrapper { outline: none !important; }

  /* ── Scrollable list ── */
  .fi-list { display: flex; flex-direction: column; gap: 6px; }

  /* ── Trend badge ── */
  .fi-trend {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 4px;
  }

  /* ── Big number accent ── */
  .fi-big-number {
    font-size: 48px;
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1;
  }
`

/* ─── Sub-components ────────────────────────────────────────────────────── */
function StatCard({ title, value, subtitle, accent = T.blue, icon: Icon }) {
  return (
    <div className="fi-stat">
      {Icon && (
        <div className="fi-stat-icon" style={{ background: `${accent}18` }}>
          <Icon size={16} color={accent} />
        </div>
      )}
      <div className="fi-stat-label">{title}</div>
      <div className="fi-stat-value">{value}</div>
      {subtitle && <div className="fi-stat-sub">{subtitle}</div>}
    </div>
  )
}

function SectionHeader({ icon: Icon, iconColor = T.blue, title, subtitle }) {
  return (
    <div className="fi-section-header">
      <div className="fi-section-icon" style={{ background: `${iconColor}18` }}>
        <Icon size={15} color={iconColor} />
      </div>
      <div>
        <div className="fi-section-title">{title}</div>
        {subtitle && <div className="fi-section-sub">{subtitle}</div>}
      </div>
    </div>
  )
}

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: T.bg3, border: `1px solid ${T.borderMd}`,
      borderRadius: 8, padding: '8px 12px',
      fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
      color: T.text, boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
    }}>
      <div style={{ color: T.textMd, marginBottom: 4, fontSize: 10 }}>{label}</div>
      <div style={{ color: T.blue, fontWeight: 600 }}>{payload[0].value} flights</div>
    </div>
  )
}

const CustomPieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: T.bg3, border: `1px solid ${T.borderMd}`,
      borderRadius: 8, padding: '8px 12px',
      fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
      color: T.text, boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
    }}>
      <div style={{ color: payload[0].payload.fill, fontWeight: 600 }}>{payload[0].name}</div>
      <div style={{ color: T.textMd }}>{payload[0].value} flights</div>
    </div>
  )
}

/* ─── Main Component ────────────────────────────────────────────────────── */
function FlightInsights({ flights }) {
  const insights = useMemo(() => {
    if (!flights || flights.length === 0) return null

    const activeFlights   = flights.filter(f => !f.on_ground)
    const groundedFlights = flights.filter(f => f.on_ground)

    const countryStats = flights.reduce((acc, flight) => {
      const country = flight.origin_country || 'Unknown'
      if (!acc[country]) acc[country] = { count: 0, active: 0, grounded: 0 }
      acc[country].count++
      flight.on_ground ? acc[country].grounded++ : acc[country].active++
      return acc
    }, {})

    const topCountries = Object.entries(countryStats)
      .map(([country, data]) => ({ country, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    const altitudeRanges = { 'Ground': 0, 'Low (0–3k)': 0, 'Mid (3–7k)': 0, 'High (7–10k)': 0, 'Cruise 10k+': 0 }
    flights.forEach(f => {
      if (f.on_ground || !f.altitude)   altitudeRanges['Ground']++
      else if (f.altitude < 3000)       altitudeRanges['Low (0–3k)']++
      else if (f.altitude < 7000)       altitudeRanges['Mid (3–7k)']++
      else if (f.altitude < 10000)      altitudeRanges['High (7–10k)']++
      else                              altitudeRanges['Cruise 10k+']++
    })

    const altitudeData = Object.entries(altitudeRanges).map(([range, count]) => ({ range, count }))

    const speedRanges = { 'Stationary': 0, 'Slow <100': 0, 'Med 100–200': 0, 'Fast 200–250': 0, 'Max 250+': 0 }
    flights.forEach(f => {
      if (!f.velocity || f.on_ground)  speedRanges['Stationary']++
      else if (f.velocity < 100)       speedRanges['Slow <100']++
      else if (f.velocity < 200)       speedRanges['Med 100–200']++
      else if (f.velocity < 250)       speedRanges['Fast 200–250']++
      else                             speedRanges['Max 250+']++
    })

    const speedData = Object.entries(speedRanges).map(([range, count]) => ({ range, count }))

    const speeds  = activeFlights.filter(f => f.velocity).map(f => f.velocity)
    const avgSpeed = speeds.length ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length) : 0
    const maxSpeed = speeds.length ? Math.round(Math.max(...speeds)) : 0

    const highAltitudeFlights = [...activeFlights]
      .filter(f => f.altitude && f.altitude > 10000)
      .sort((a, b) => b.altitude - a.altitude)
      .slice(0, 5)

    const fastestFlights = [...activeFlights]
      .filter(f => f.velocity)
      .sort((a, b) => b.velocity - a.velocity)
      .slice(0, 5)

    return {
      totalFlights: flights.length,
      activeFlights: activeFlights.length,
      groundedFlights: groundedFlights.length,
      topCountries, altitudeData, speedData,
      avgSpeed, maxSpeed,
      highAltitudeFlights, fastestFlights,
      activeRatio: Math.round((activeFlights.length / flights.length) * 100),
    }
  }, [flights])

  if (!insights) {
    return (
      <>
        <style>{GLOBAL_CSS}</style>
        <div className="fi-root">
          <div className="fi-card">
            <div className="fi-empty">
              <AlertCircle size={28} color={T.textSm} />
              No flight data available
            </div>
          </div>
        </div>
      </>
    )
  }

  const maxCountryCount = insights.topCountries[0]?.count || 1

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div className="fi-root">

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: T.blueD, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: `1px solid rgba(74,158,255,0.2)`
            }}>
              <Plane size={18} color={T.blue} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.01em' }}>Flight Insights</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: T.textSm, marginTop: 1 }}>
                Real-time airspace analytics
              </div>
            </div>
          </div>
          <div className="fi-pill fi-pill-green">
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: T.green }} />
            Live
          </div>
        </div>

        {/* ── Top Stats ── */}
        <div className="fi-grid-4" style={{ marginBottom: 16 }}>
          <StatCard title="Total Tracked"   value={insights.totalFlights.toLocaleString()} subtitle="Aircraft in view"            accent={T.blue}   icon={Globe2}    />
          <StatCard title="Airborne"        value={insights.activeFlights.toLocaleString()} subtitle={`${insights.activeRatio}% of total`} accent={T.green}  icon={Plane}     />
          <StatCard title="On Ground"       value={insights.groundedFlights.toLocaleString()} subtitle="Taxiing or parked"         accent={T.amber}  icon={MapPin}    />
          <StatCard title="Avg Speed"       value={`${insights.avgSpeed} m/s`} subtitle={`Max ${insights.maxSpeed} m/s`}           accent={T.purple} icon={Gauge}     />
        </div>

        {/* ── Activity Overview ── */}
        <div className="fi-card" style={{ marginBottom: 16 }}>
          <div className="fi-card-body">
            <SectionHeader icon={Activity} iconColor={T.green} title="Activity Overview" subtitle="Flight status breakdown" />
            <div style={{ display: 'flex', gap: 24 }}>
              {/* Big number */}
              <div style={{ flex: '0 0 auto' }}>
                <div className="fi-big-number" style={{ color: T.text }}>{insights.activeRatio}<span style={{ fontSize: 20, color: T.textMd }}>%</span></div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: T.textSm, marginTop: 4 }}>AIRBORNE RATIO</div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
                <div className="fi-activity">
                  <div className="fi-activity-label">Airborne</div>
                  <div className="fi-activity-bar">
                    <div className="fi-activity-fill" style={{ width: `${insights.activeRatio}%`, background: T.green }} />
                  </div>
                  <div className="fi-activity-val" style={{ color: T.green }}>{insights.activeFlights}</div>
                </div>
                <div className="fi-activity">
                  <div className="fi-activity-label">Grounded</div>
                  <div className="fi-activity-bar">
                    <div className="fi-activity-fill" style={{ width: `${100 - insights.activeRatio}%`, background: T.amber }} />
                  </div>
                  <div className="fi-activity-val" style={{ color: T.amber }}>{insights.groundedFlights}</div>
                </div>
                <div className="fi-activity">
                  <div className="fi-activity-label">Cruise alt</div>
                  <div className="fi-activity-bar">
                    <div className="fi-activity-fill" style={{
                      width: `${Math.round((insights.altitudeData.find(d => d.range === 'Cruise 10k+')?.count || 0) / insights.totalFlights * 100)}%`,
                      background: T.blue
                    }} />
                  </div>
                  <div className="fi-activity-val" style={{ color: T.blue }}>
                    {insights.altitudeData.find(d => d.range === 'Cruise 10k+')?.count || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Charts Row ── */}
        <div className="fi-grid-3" style={{ marginBottom: 16 }}>

          {/* Top Countries Bar */}
          <div className="fi-card" style={{ gridColumn: 'span 1' }}>
            <div className="fi-card-body">
              <SectionHeader icon={Globe2} iconColor={T.blue} title="Top Countries" subtitle="By flight count" />
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={insights.topCountries.slice(0, 7)} barSize={14}
                  margin={{ top: 0, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={T.border} />
                  <XAxis dataKey="country" tick={{ fill: T.textSm, fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false} tickLine={false} interval={0}
                    tickFormatter={v => v.length > 6 ? v.slice(0, 6) + '…' : v} />
                  <YAxis tick={{ fill: T.textSm, fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false} tickLine={false} />
                  <ChartTooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {insights.topCountries.slice(0, 7).map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} opacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Altitude Pie */}
          <div className="fi-card">
            <div className="fi-card-body">
              <SectionHeader icon={TrendingUp} iconColor={T.purple} title="Altitude Bands" subtitle="Distribution by height" />
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <PieChart width={180} height={180}>
                  <Pie data={insights.altitudeData} cx={85} cy={85}
                    innerRadius={48} outerRadius={78}
                    paddingAngle={3} dataKey="count">
                    {insights.altitudeData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<CustomPieTooltip />} />
                </PieChart>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginTop: 4 }}>
                {insights.altitudeData.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: CHART_COLORS[i % CHART_COLORS.length], flexShrink: 0 }} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: T.textMd }}>
                      {d.range}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Speed Distribution Bar */}
          <div className="fi-card">
            <div className="fi-card-body">
              <SectionHeader icon={Gauge} iconColor={T.amber} title="Speed Bands" subtitle="Velocity distribution" />
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={insights.speedData} barSize={14}
                  margin={{ top: 0, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={T.border} />
                  <XAxis dataKey="range" tick={{ fill: T.textSm, fontSize: 8, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false} tickLine={false}
                    tickFormatter={v => v.split(' ')[0]} />
                  <YAxis tick={{ fill: T.textSm, fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false} tickLine={false} />
                  <ChartTooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {insights.speedData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} opacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ── High Performance Flights ── */}
        <div className="fi-grid-2" style={{ marginBottom: 16 }}>

          {/* Highest Altitude */}
          <div className="fi-card">
            <div className="fi-card-body">
              <SectionHeader icon={TrendingUp} iconColor={T.purple} title="Highest Altitude" subtitle="Top 5 by elevation" />
              <div className="fi-list">
                {insights.highAltitudeFlights.length === 0 ? (
                  <div style={{ color: T.textSm, fontSize: 12, padding: '12px 0', fontFamily: "'JetBrains Mono', monospace" }}>No cruise-altitude data</div>
                ) : insights.highAltitudeFlights.map((flight, idx) => (
                  <div key={idx} className="fi-flight-row">
                    <div className="fi-rank">#{idx + 1}</div>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: T.bg3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Plane size={13} color={T.purple} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="fi-callsign">{flight.callsign?.trim() || flight.icao24 || 'N/A'}</div>
                      <div className="fi-country-tag">{flight.origin_country}</div>
                    </div>
                    <div>
                      <div className="fi-metric" style={{ color: T.purple }}>{Math.round(flight.altitude).toLocaleString()} m</div>
                      <div className="fi-metric-sub">{Math.round(flight.altitude / 1000).toFixed(1)}k m</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Fastest Flights */}
          <div className="fi-card">
            <div className="fi-card-body">
              <SectionHeader icon={Zap} iconColor={T.amber} title="Fastest Flights" subtitle="Top 5 by velocity" />
              <div className="fi-list">
                {insights.fastestFlights.length === 0 ? (
                  <div style={{ color: T.textSm, fontSize: 12, padding: '12px 0', fontFamily: "'JetBrains Mono', monospace" }}>No velocity data</div>
                ) : insights.fastestFlights.map((flight, idx) => (
                  <div key={idx} className="fi-flight-row">
                    <div className="fi-rank">#{idx + 1}</div>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: T.bg3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Wind size={13} color={T.amber} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="fi-callsign">{flight.callsign?.trim() || flight.icao24 || 'N/A'}</div>
                      <div className="fi-country-tag">{flight.origin_country}</div>
                    </div>
                    <div>
                      <div className="fi-metric" style={{ color: T.amber }}>{Math.round(flight.velocity)} m/s</div>
                      <div className="fi-metric-sub">{Math.round(flight.velocity * 3.6)} km/h</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Country Breakdown ── */}
        <div className="fi-card">
          <div className="fi-card-body">
            <SectionHeader icon={Globe2} iconColor={T.blue} title="Country Breakdown" subtitle="Top 6 origin countries" />
            <div className="fi-grid-3">
              {insights.topCountries.slice(0, 6).map((country, idx) => (
                <div key={idx} className="fi-country-card">
                  {/* Name + rank bar */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div className="fi-country-name">{country.country}</div>
                    <div className="fi-pill fi-pill-blue" style={{ flexShrink: 0 }}>#{idx + 1}</div>
                  </div>
                  {/* Progress */}
                  <div className="fi-bar-track" style={{ marginBottom: 10 }}>
                    <div className="fi-bar-fill" style={{
                      width: `${Math.round((country.count / maxCountryCount) * 100)}%`,
                      background: CHART_COLORS[idx % CHART_COLORS.length]
                    }} />
                  </div>
                  <div className="fi-country-stats">
                    <div className="fi-country-stat">
                      <div className="fi-country-stat-val">{country.count}</div>
                      <div className="fi-country-stat-lbl">Total</div>
                    </div>
                    <div className="fi-country-stat">
                      <div className="fi-country-stat-val" style={{ color: T.green }}>{country.active}</div>
                      <div className="fi-country-stat-lbl">Active</div>
                    </div>
                    <div className="fi-country-stat">
                      <div className="fi-country-stat-val" style={{ color: T.amber }}>{country.grounded}</div>
                      <div className="fi-country-stat-lbl">Ground</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </>
  )
}

export default FlightInsights