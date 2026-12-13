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
  const deleteCaptainTarget = captains.find(c => c.id === deleteCaptainId) || null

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
    <div className="trainers-page">

      <div className="trainers-heading">
        <div>
          <span className="trainers-eyebrow">TEAM ROSTER</span>
          <h1>Coaches Management</h1>
          <p>View registered COACH accounts and their scheduled classes.</p>
        </div>
      </div>

      <div className="trainer-stats">
        <div className="trainer-stat-card">
          <div className="trainer-stat-icon orange"><Users size={22} /></div>
          <div>
            <span>Total Coaches</span>
            <h2>{stats.total}</h2>
            <small>Registered COACH users</small>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon green"><UserCheck size={22} /></div>
          <div>
            <span>Active Coaches</span>
            <h2>{stats.active}</h2>
            <small>Enabled accounts</small>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon red"><UserX size={22} /></div>
          <div>
            <span>Inactive Coaches</span>
            <h2>{stats.inactive}</h2>
            <small>Disabled accounts</small>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon blue"><Dumbbell size={22} /></div>
          <div>
            <span>Total Classes</span>
            <h2>{stats.classes}</h2>
            <small>Created across coaches</small>
          </div>
        </div>
      </div>

      <div className="trainers-table-card">
        <div className="trainers-table-header">
          <div>
            <h2>All Coaches</h2>
            <p>Manage coaches and inspect assigned classes</p>
          </div>

          <div className="trainers-controls">
            <div className="trainer-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search coach or class..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading && <LoadingState text="Loading coaches..." />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && (
          <>
            <div className="trainers-table-wrapper">
              <table className="trainers-table">
                <thead>
                  <tr>
                    <th>Coach</th>
                    <th>Account ID</th>
                    <th>Role</th>
                    <th>Classes</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCaptains.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="trainers-empty">
                        <Dumbbell size={30} />
                        <strong>No coaches found</strong>
                        <span>No users with role COACH matched your filter.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredCaptains.map(captain => (
                      <tr key={captain.id}>
                        <td>
                          <div className="trainer-person">
                            <div className="trainer-avatar">{getInitials(captain.fullName)}</div>
                            <div>
                              <strong>{captain.fullName}</strong>
                              <span>{captain.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>#{captain.id}</td>
                        <td>
                          <span className="specialization-tag">{captain.role}</span>
                        </td>
                        <td>
                          <span className="class-count">
                            {captain.classes?.length || 0} Classes
                          </span>
                        </td>
                        <td>
                          <span className={`trainer-status ${captain.status?.toLowerCase()}`}>
                            {captain.status}
                          </span>
                        </td>
                        <td>
                          <div className="trainer-actions">
                            <button
                              title="View classes"
                              onClick={() => setSelectedId(captain.id)}
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              className="delete-action"
                              title="Delete coach"
                              onClick={() => {
                                setActionError('')
                                setDeleteCaptainId(captain.id)
                              }}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="trainers-table-footer">
              <span>
                Showing <strong>{filteredCaptains.length}</strong> of{' '}
                <strong>{captains.length}</strong> coaches
              </span>
            </div>
          </>
        )}
      </div>

      {selectedCaptain && (
        <div className="trainer-modal-overlay" onClick={() => setSelectedId(null)}>
          <div className="trainer-details-modal" onClick={e => e.stopPropagation()}>
            <div className="trainer-modal-header">
              <div>
                <h2>Coach Details</h2>
                <p>Account and class schedule overview</p>
              </div>
              <button className="details-close" onClick={() => setSelectedId(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="trainer-details-top">
              <div className="trainer-details-avatar">{getInitials(selectedCaptain.fullName)}</div>
              <h2>{selectedCaptain.fullName}</h2>
              <span>{selectedCaptain.role}</span>
              <span className={`trainer-status ${selectedCaptain.status?.toLowerCase()}`}>
                {selectedCaptain.status}
              </span>
            </div>

            <div className="trainer-details-info">
              <div>
                <span>Email</span>
                <strong><Mail size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{selectedCaptain.email}</strong>
              </div>
              <div>
                <span>User ID</span>
                <strong>#{selectedCaptain.id}</strong>
              </div>
            </div>

            <div className="trainer-details-classes">
              <div className="details-classes-heading">
                <h3>Assigned Classes</h3>
                <span>{selectedCaptain.classes?.length || 0} Classes</span>
              </div>

              {!selectedCaptain.classes?.length ? (
                <p>No classes created by this coach yet.</p>
              ) : (
                <div className="details-class-list">
                  {selectedCaptain.classes.map(cls => (
                    <div key={cls.id} className="details-class-card">
                      <div className="details-class-name">
                        <strong>{cls.name}</strong>
                        <span>{cls.status}</span>
                      </div>
                      <div className="details-class-schedules">
                        <div className="details-schedule-item">
                          <CalendarDays size={15} />
                          <span>{formatDateTime(cls.startTime)}</span>
                          <div>
                            <Clock size={14} />
                            <span>{cls.bookedCount}/{cls.capacity} booked</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {deleteCaptainTarget && (
        <div className="trainer-modal-overlay" onClick={() => setDeleteCaptainId(null)}>
          <div className="captain-delete-modal" onClick={e => e.stopPropagation()}>
            <div className="captain-delete-icon">
              <Trash2 size={24} />
            </div>
            <h2>Delete Coach?</h2>
            <p>
              Are you sure you want to delete <strong>{deleteCaptainTarget.fullName}</strong>?
              This action cannot be undone.
            </p>
            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}
            <div className="captain-delete-actions">
              <button
                className="captain-delete-cancel"
                onClick={() => setDeleteCaptainId(null)}
              >
                Cancel
              </button>
              <button
                className="captain-delete-confirm"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Deleting...' : 'Delete Coach'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default CaptainsPage
