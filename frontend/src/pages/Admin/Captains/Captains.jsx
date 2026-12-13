import { useMemo, useState } from 'react'
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Dumbbell,
  Trash2,
  Eye,
  X,
  Mail,
  CalendarDays,
  Clock
} from 'lucide-react'
import { captainsService } from '../../../services/captainsService'
import { useFetch } from '../../../hooks/useFetch'
import { getInitials } from '../../../utils/roles'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Captains.css'

const formatDateTime = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function CaptainsPage() {
  const {
    data: captains,
    loading,
    error,
    reload
  } = useFetch(captainsService.getAll)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [deleteCaptainId, setDeleteCaptainId] = useState(null)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const selectedCaptain = captains.find(c => c.id === selectedId) || null

  const stats = useMemo(() => ({
    total: captains.length,
    active: captains.filter(c => c.active).length,
    inactive: captains.filter(c => !c.active).length,
    classes: captains.reduce((sum, c) => sum + (c.classes?.length || 0), 0)
  }), [captains])

  const filteredCaptains = captains.filter(captain => {
    const value = search.toLowerCase()
    const matchesSearch =
      captain.fullName?.toLowerCase().includes(value) ||
      captain.email?.toLowerCase().includes(value) ||
      (captain.classes || []).some(item =>
        item.name?.toLowerCase().includes(value)
      )

    const matchesFilter =
      filter === 'All' || captain.status === filter

    return matchesSearch && matchesFilter
  })

  const handleDelete = async () => {
    setSaving(true)
    setActionError('')

    try {
      await captainsService.remove(deleteCaptainId)
      if (selectedId === deleteCaptainId) setSelectedId(null)
      setDeleteCaptainId(null)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="captains-page">

      <div className="captains-header">
        <div>
          <h1>Coaches Management</h1>
          <p>View registered COACH users and their scheduled classes</p>
        </div>
      </div>

      <div className="captains-stats">
        <div className="captain-stat-card">
          <div className="captain-stat-icon orange"><Users size={22} /></div>
          <div>
            <p>Total Coaches</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="captain-stat-card">
          <div className="captain-stat-icon green"><UserCheck size={22} /></div>
          <div>
            <p>Active Coaches</p>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="captain-stat-card">
          <div className="captain-stat-icon red"><UserX size={22} /></div>
          <div>
            <p>Inactive Coaches</p>
            <h2>{stats.inactive}</h2>
          </div>
        </div>

        <div className="captain-stat-card">
          <div className="captain-stat-icon blue"><Dumbbell size={22} /></div>
          <div>
            <p>Total Classes</p>
            <h2>{stats.classes}</h2>
          </div>
        </div>
      </div>

      <div className="captains-toolbar">
        <div className="captains-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by coach name, email, or class..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="captains-filter"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {loading && <LoadingState text="Loading coaches..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && (
        <div className="captains-grid">
          {filteredCaptains.length === 0 ? (
            <div className="captains-empty">
              <Dumbbell size={36} />
              <h3>No coaches found</h3>
              <p>No users with role COACH matched your filter.</p>
            </div>
          ) : (
            filteredCaptains.map(captain => (
              <div className="captain-card" key={captain.id}>
                <div className="captain-card-top">
                  <div className="captain-card-profile">
                    <div className="captain-avatar">{getInitials(captain.fullName)}</div>
                    <div>
                      <h3>{captain.fullName}</h3>
                      <span>{captain.email}</span>
                    </div>
                  </div>
                  <span className={`captain-status ${captain.status?.toLowerCase()}`}>
                    {captain.status}
                  </span>
                </div>

                <div className="captain-card-info">
                  <div>
                    <Mail size={15} />
                    <span>Coach ID #{captain.id}</span>
                  </div>
                  <div>
                    <Dumbbell size={15} />
                    <span>{captain.classes?.length || 0} Classes Assigned</span>
                  </div>
                </div>

                <div className="captain-card-actions">
                  <button
                    className="captain-view-btn"
                    onClick={() => setSelectedId(captain.id)}
                  >
                    <Eye size={16} />
                    View Classes
                  </button>

                  <button
                    className="captain-delete-btn"
                    onClick={() => {
                      setActionError('')
                      setDeleteCaptainId(captain.id)
                    }}
                    title="Delete coach"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {selectedCaptain && (
        <div className="captain-modal-overlay" onClick={() => setSelectedId(null)}>
          <div className="captain-modal" onClick={e => e.stopPropagation()}>
            <div className="captain-modal-header">
              <div>
                <h2>{selectedCaptain.fullName}</h2>
                <p>{selectedCaptain.email}</p>
              </div>
              <button onClick={() => setSelectedId(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="captain-details-classes">
              <h3>Classes ({selectedCaptain.classes?.length || 0})</h3>

              {!selectedCaptain.classes?.length ? (
                <p style={{ color: '#9ca3af' }}>No classes created by this coach yet.</p>
              ) : (
                selectedCaptain.classes.map(cls => (
                  <div key={cls.id} className="captain-class-item" style={{ marginBottom: 10 }}>
                    <strong>{cls.name}</strong> ({cls.status})
                    <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>
                      <CalendarDays size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {formatDateTime(cls.startTime)} ·{' '}
                      <Clock size={13} style={{ verticalAlign: 'middle', margin: '0 4px' }} />
                      {cls.bookedCount}/{cls.capacity} booked
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {deleteCaptainId !== null && (
        <div className="captain-modal-overlay" onClick={() => setDeleteCaptainId(null)}>
          <div className="captain-modal" onClick={e => e.stopPropagation()}>
            <h2>Delete Coach?</h2>
            <p>Are you sure you want to delete this coach account?</p>
            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}
            <div className="captain-modal-actions">
              <button onClick={() => setDeleteCaptainId(null)}>Cancel</button>
              <button onClick={handleDelete} disabled={saving}>
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default CaptainsPage
