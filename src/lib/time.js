// Opening-hours helpers, evaluated in Africa/Nairobi time.

const dtf = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Nairobi',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function nairobiNow(date = new Date()) {
  const parts = dtf.formatToParts(date)
  const get = (t) => parts.find((p) => p.type === t)?.value
  const day = DAYS.indexOf(get('weekday'))
  const hour = parseInt(get('hour'), 10) % 24
  const minute = parseInt(get('minute'), 10)
  return { day, minutes: hour * 60 + minute }
}

// Parses "08:00-22:30" into [480, 1350]; "00:00-24:00" => [0, 1440].
export function parseRange(range) {
  if (!range || range === 'closed') return null
  const m = String(range).match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/)
  if (!m) return null
  const start = parseInt(m[1], 10) * 60 + parseInt(m[2], 10)
  let end = parseInt(m[3], 10) * 60 + parseInt(m[4], 10)
  if (end === 0 && parseInt(m[3], 10) === 24) end = 1440
  if (end <= start) end += 1440 // overnight
  return [start, end]
}

// hours: array of 7 entries (Mon..Sun), each "HH:MM-HH:MM" or null/'closed'.
export function openState(hours, now = nairobiNow()) {
  if (!Array.isArray(hours) || hours.length !== 7) return { open: false, label: 'Hours unavailable' }
  const today = parseRange(hours[now.day])
  const yesterday = parseRange(hours[(now.day + 6) % 7])
  if (today && now.minutes >= today[0] && now.minutes < today[1]) {
    const closesAt = today[1] % 1440
    return {
      open: true,
      label: today[1] >= 1440 ? 'Open 24 hours' : `Open now · closes ${fmtMin(closesAt)}`,
    }
  }
  if (yesterday && yesterday[1] > 1440 && now.minutes < yesterday[1] - 1440) {
    return { open: true, label: `Open now · closes ${fmtMin(yesterday[1] - 1440)}` }
  }
  if (today && now.minutes < today[0]) {
    return { open: false, label: `Closed · opens ${fmtMin(today[0])} today` }
  }
  // Next open day
  for (let i = 1; i <= 7; i++) {
    const r = parseRange(hours[(now.day + i) % 7])
    if (r) {
      const name = i === 1 ? 'tomorrow' : DAYS[(now.day + i) % 7]
      return { open: false, label: `Closed · opens ${fmtMin(r[0])} ${name}` }
    }
  }
  return { open: false, label: 'Closed' }
}

function fmtMin(mins) {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  const suffix = h < 12 ? 'am' : 'pm'
  const hh = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${hh}${suffix}` : `${hh}:${String(m).padStart(2, '0')}${suffix}`
}

export function hoursByDay(hours) {
  return DAYS.map((d, i) => {
    const r = parseRange(hours?.[i])
    let text = 'Closed'
    if (r) {
      const end = r[1] >= 1440 ? 'midnight' : fmtMin(r[1] % 1440)
      text = `${fmtMin(r[0])} – ${end}`
    }
    return { day: d, text, closed: !r }
  })
}
