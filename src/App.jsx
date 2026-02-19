import { useMemo, useState } from 'react'

const initialParticipants = [
  {
    id: crypto.randomUUID(),
    fullName: 'Anna Schmidt',
    email: 'anna.schmidt@example.de',
    role: 'Teilnehmerin',
    status: 'Aktiv',
    enrolledContentIds: [],
  },
  {
    id: crypto.randomUUID(),
    fullName: 'Lukas Weber',
    email: 'lukas.weber@example.de',
    role: 'Trainer',
    status: 'Aktiv',
    enrolledContentIds: [],
  },
]

const initialContent = [
  {
    id: crypto.randomUUID(),
    title: 'Sicherheit im Betrieb',
    category: 'Compliance',
    durationHours: 3,
    difficulty: 'Mittel',
    owner: 'Team HR',
  },
  {
    id: crypto.randomUUID(),
    title: 'Einführung in Windmill Workflows',
    category: 'System',
    durationHours: 2,
    difficulty: 'Einfach',
    owner: 'IT Academy',
  },
]

const initialSessions = [
  {
    id: crypto.randomUUID(),
    contentTitle: 'Sicherheit im Betrieb',
    date: '2026-03-12',
    trainer: 'Lukas Weber',
    location: 'Raum A1',
    seats: 25,
  },
]

const tabs = [
  { key: 'overview', label: 'Übersicht' },
  { key: 'participants', label: 'Teilnehmer' },
  { key: 'content', label: 'Schulungsinhalte' },
  { key: 'sessions', label: 'Termine' },
  { key: 'settings', label: 'Einstellungen' },
]

const emptyParticipant = {
  fullName: '',
  email: '',
  role: 'Teilnehmer',
  status: 'Aktiv',
}

const emptyContent = {
  title: '',
  category: '',
  durationHours: 1,
  difficulty: 'Einfach',
  owner: '',
}

const emptySession = {
  contentTitle: '',
  date: '',
  trainer: '',
  location: '',
  seats: 10,
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [participants, setParticipants] = useState(initialParticipants)
  const [contentItems, setContentItems] = useState(initialContent)
  const [sessions, setSessions] = useState(initialSessions)

  const [participantForm, setParticipantForm] = useState(emptyParticipant)
  const [contentForm, setContentForm] = useState(emptyContent)
  const [sessionForm, setSessionForm] = useState(emptySession)

  const [query, setQuery] = useState('')

  const filteredParticipants = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return participants
    return participants.filter((person) =>
      [person.fullName, person.email, person.role, person.status]
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [participants, query])

  const totalSeats = sessions.reduce((sum, session) => sum + Number(session.seats || 0), 0)

  const addParticipant = (event) => {
    event.preventDefault()
    setParticipants((prev) => [
      {
        id: crypto.randomUUID(),
        ...participantForm,
        enrolledContentIds: [],
      },
      ...prev,
    ])
    setParticipantForm(emptyParticipant)
  }

  const addContent = (event) => {
    event.preventDefault()
    setContentItems((prev) => [
      {
        id: crypto.randomUUID(),
        ...contentForm,
        durationHours: Number(contentForm.durationHours),
      },
      ...prev,
    ])
    setContentForm(emptyContent)
  }

  const addSession = (event) => {
    event.preventDefault()
    setSessions((prev) => [
      {
        id: crypto.randomUUID(),
        ...sessionForm,
        seats: Number(sessionForm.seats),
      },
      ...prev,
    ])
    setSessionForm(emptySession)
  }

  const removeById = (setter, id) => setter((prev) => prev.filter((item) => item.id !== id))

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>Windmill Admin</h1>
        <p>Steuere Teilnehmer, Inhalte und Trainingstermine zentral.</p>
        <nav>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content-area">
        <header className="topbar">
          <input
            placeholder="Suchen nach Name, Rolle, E-Mail ..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </header>

        {activeTab === 'overview' && (
          <section className="grid three">
            <StatsCard label="Teilnehmer" value={participants.length} />
            <StatsCard label="Schulungsinhalte" value={contentItems.length} />
            <StatsCard label="Verfügbare Sitzplätze" value={totalSeats} />
          </section>
        )}

        {activeTab === 'participants' && (
          <section className="grid two">
            <Panel title="Neuen Teilnehmer anlegen">
              <form onSubmit={addParticipant} className="form-grid">
                <Input label="Name" value={participantForm.fullName} onChange={(value) => setParticipantForm((prev) => ({ ...prev, fullName: value }))} required />
                <Input label="E-Mail" type="email" value={participantForm.email} onChange={(value) => setParticipantForm((prev) => ({ ...prev, email: value }))} required />
                <Select
                  label="Rolle"
                  value={participantForm.role}
                  onChange={(value) => setParticipantForm((prev) => ({ ...prev, role: value }))}
                  options={['Teilnehmer', 'Teilnehmerin', 'Trainer', 'Admin']}
                />
                <Select
                  label="Status"
                  value={participantForm.status}
                  onChange={(value) => setParticipantForm((prev) => ({ ...prev, status: value }))}
                  options={['Aktiv', 'Inaktiv', 'Wartend']}
                />
                <button className="primary">Hinzufügen</button>
              </form>
            </Panel>

            <Panel title="Teilnehmerliste">
              <Table
                columns={['Name', 'E-Mail', 'Rolle', 'Status', 'Aktionen']}
                rows={filteredParticipants.map((participant) => (
                  <tr key={participant.id}>
                    <td>{participant.fullName}</td>
                    <td>{participant.email}</td>
                    <td>{participant.role}</td>
                    <td>{participant.status}</td>
                    <td>
                      <button className="danger" onClick={() => removeById(setParticipants, participant.id)}>
                        Löschen
                      </button>
                    </td>
                  </tr>
                ))}
              />
            </Panel>
          </section>
        )}

        {activeTab === 'content' && (
          <section className="grid two">
            <Panel title="Schulungsinhalt erstellen">
              <form onSubmit={addContent} className="form-grid">
                <Input label="Titel" value={contentForm.title} onChange={(value) => setContentForm((prev) => ({ ...prev, title: value }))} required />
                <Input label="Kategorie" value={contentForm.category} onChange={(value) => setContentForm((prev) => ({ ...prev, category: value }))} required />
                <Input
                  label="Dauer (Stunden)"
                  type="number"
                  min="1"
                  value={contentForm.durationHours}
                  onChange={(value) => setContentForm((prev) => ({ ...prev, durationHours: value }))}
                  required
                />
                <Input label="Verantwortlich" value={contentForm.owner} onChange={(value) => setContentForm((prev) => ({ ...prev, owner: value }))} required />
                <Select
                  label="Schwierigkeit"
                  value={contentForm.difficulty}
                  onChange={(value) => setContentForm((prev) => ({ ...prev, difficulty: value }))}
                  options={['Einfach', 'Mittel', 'Fortgeschritten']}
                />
                <button className="primary">Inhalt speichern</button>
              </form>
            </Panel>

            <Panel title="Inhaltskatalog">
              <Table
                columns={['Titel', 'Kategorie', 'Dauer', 'Schwierigkeit', 'Owner', 'Aktionen']}
                rows={contentItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>{item.durationHours}h</td>
                    <td>{item.difficulty}</td>
                    <td>{item.owner}</td>
                    <td>
                      <button className="danger" onClick={() => removeById(setContentItems, item.id)}>
                        Entfernen
                      </button>
                    </td>
                  </tr>
                ))}
              />
            </Panel>
          </section>
        )}

        {activeTab === 'sessions' && (
          <section className="grid two">
            <Panel title="Trainingstermin planen">
              <form onSubmit={addSession} className="form-grid">
                <Input
                  label="Schulungsinhalt"
                  value={sessionForm.contentTitle}
                  onChange={(value) => setSessionForm((prev) => ({ ...prev, contentTitle: value }))}
                  required
                />
                <Input label="Trainer" value={sessionForm.trainer} onChange={(value) => setSessionForm((prev) => ({ ...prev, trainer: value }))} required />
                <Input label="Ort" value={sessionForm.location} onChange={(value) => setSessionForm((prev) => ({ ...prev, location: value }))} required />
                <Input label="Datum" type="date" value={sessionForm.date} onChange={(value) => setSessionForm((prev) => ({ ...prev, date: value }))} required />
                <Input
                  label="Sitzplätze"
                  type="number"
                  min="1"
                  value={sessionForm.seats}
                  onChange={(value) => setSessionForm((prev) => ({ ...prev, seats: value }))}
                  required
                />
                <button className="primary">Termin anlegen</button>
              </form>
            </Panel>

            <Panel title="Geplante Termine">
              <Table
                columns={['Inhalt', 'Datum', 'Trainer', 'Ort', 'Sitzplätze', 'Aktionen']}
                rows={sessions.map((session) => (
                  <tr key={session.id}>
                    <td>{session.contentTitle}</td>
                    <td>{session.date}</td>
                    <td>{session.trainer}</td>
                    <td>{session.location}</td>
                    <td>{session.seats}</td>
                    <td>
                      <button className="danger" onClick={() => removeById(setSessions, session.id)}>
                        Löschen
                      </button>
                    </td>
                  </tr>
                ))}
              />
            </Panel>
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="grid one">
            <Panel title="Systemeinstellungen">
              <ul className="settings-list">
                <li>Benutzerrollen und Rechte verwalten</li>
                <li>Benachrichtigungen für neue Termine aktivieren</li>
                <li>Exportoptionen für Teilnehmerlisten konfigurieren</li>
                <li>Branding für Windmill-Schulungsportal anpassen</li>
              </ul>
            </Panel>
          </section>
        )}
      </main>
    </div>
  )
}

function StatsCard({ label, value }) {
  return (
    <article className="stats-card">
      <p>{label}</p>
      <h2>{value}</h2>
    </article>
  )
}

function Panel({ title, children }) {
  return (
    <article className="panel">
      <h3>{title}</h3>
      {children}
    </article>
  )
}

function Input({ label, onChange, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function Select({ label, options, onChange, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select {...props} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

function Table({ columns, rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  )
}
