import { useCallback, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  Clock,
  Users,
  Dumbbell,
  Activity,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Filter,
  Plus,
  Pencil,
  DollarSign
} from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import { classesService } from '../../../services/classesService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './MyClasses.css'

const filters = ['All', 'SCHEDULED', 'COMPLETED', 'CANCELLED']
const colors = ['orange', 'blue', 'purple']

const emptyForm = {
  name: '',
  description: '',
  startTime: '',
  endTime: '',
  capacity: '20',
  price: '150'
}

const getPercent = (booked, capacity) =>
  capacity ? Math.min(Math.round((booked / capacity) * 100), 100) : 0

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

const toInputDateTime = (iso) => (iso ? iso.slice(0, 16) : '')
const toApiDateTime = (val) => (val && val.length === 16 ? `${val}:00` : val)

function MyClasses() {
  const { user } = useAuth()

  const fetchMine = useCallback(
    () => classesService.getMine(user?.id),
    [user?.id]
  )
  const { data: classes, loading, error, reload } = useFetch(fetchMine)

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selectedClass, setSelectedClass] = useState(null)

  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const filteredClasses = useMemo(() => {
    const value = searchTerm.toLowerCase()
    return classes.filter((item) => {
      const matchesSearch =
        item.name?.toLowerCase().includes(value) ||
        item.description?.toLowerCase().includes(value)

      const matchesFilter =
        activeFilter === 'All' || item.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [classes, searchTerm, activeFilter])

  const scheduledCount = classes.filter((item) => item.status === 'SCHEDULED').length
  const completedCount = classes.filter((item) => item.status === 'COMPLETED').length
  const totalBooked = classes
    .filter((item) => item.status === 'SCHEDULED')
    .reduce((total, item) => total + Number(item.bookedCount || 0), 0)

  const getStatusIcon = (status) => {
    if (status === 'SCHEDULED' || status === 'COMPLETED') return <CheckCircle2 size={15} />
    return <XCircle size={15} />
  }

  const openAddModal = () => {
    setEditingClass(null)
    setFormData(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const openEditModal = (item) => {
    setEditingClass(item)
    setFormData({
      name: item.name || '',
      description: item.description || '',
      startTime: toInputDateTime(item.startTime),
      endTime: toInputDateTime(item.endTime),
      capacity: String(item.capacity ?? ''),
      price: String(item.price ?? '0')
    })
    setActionError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingClass(null)
    setFormData(emptyForm)
    setActionError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      startTime: toApiDateTime(formData.startTime),
      endTime: toApiDateTime(formData.endTime),
      capacity: Number(formData.capacity),
      price: Number(formData.price)
    }

    setSaving(true)
    setActionError('')

    try {
      if (editingClass) {
        await classesService.update(editingClass.id, payload)
      } else {
        await classesService.create(payload)
      }
      closeModal()
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const renderCards = () => {
    if (loading) return <LoadingState text="Loading your classes..." />
    if (error) return <ErrorState message={error} onRetry={reload} />

    if (filteredClasses.length === 0) {
      return (
        <div className="classes-empty">
          <Dumbbell size={35} />
          <h3>No classes found</h3>
          <p>Create a new class or change your search filters.</p>
        </div>
      )
    }

    return filteredClasses.map((item, index) => {
      const color = colors[index % colors.length]

      return (
        <div className="my-class-card" key={item.id}>
          <div className={`class-card-top ${color}`}>
            <div className="class-card-category">
              <Dumbbell size={15} />
              Class #{item.id}
            </div>

            <span className={`class-status ${item.status?.toLowerCase()}`}>
              {getStatusIcon(item.status)}
              {item.status}
            </span>
          </div>

          <div className="class-card-body">
            <h3>{item.name}</h3>
            <p className="class-description">{item.description || 'No description provided.'}</p>

            <div className="class-info-list">
              <div>
                <CalendarDays size={16} />
                <span>Start: {formatDateTime(item.startTime)}</span>
              </div>

              <div>
                <Clock size={16} />
                <span>End: {formatDateTime(item.endTime)}</span>
              </div>

              <div>
                <DollarSign size={16} />
                <span>{Number(item.price || 0).toLocaleString()} EGP</span>
              </div>

              <div>
                <Users size={16} />
                <span>{item.bookedCount} / {item.capacity} Booked</span>
              </div>
            </div>

            <div className="class-capacity">
              <div className="class-capacity-heading">
                <span>Class Capacity</span>
                <strong>{getPercent(item.bookedCount, item.capacity)}%</strong>
              </div>

              <div className="class-capacity-track">
                <div
                  className={`class-capacity-fill ${color}`}
                  style={{ width: `${getPercent(item.bookedCount, item.capacity)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="class-card-footer">
            <button onClick={() => openEditModal(item)}>
              <Pencil size={15} />
              Edit
            </button>

            <button onClick={() => setSelectedClass(item)}>
              View Details
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      )
    })
  }

  return (
    <div className="my-classes-page">
      <div className="my-classes-heading">
        <div>
          <span className="classes-eyebrow">YOUR SCHEDULE</span>
          <h1>My Classes</h1>
          <p>Create and manage your fitness classes.</p>
        </div>

        <button
          className="class-modal-close"
          style={{ width: 'auto', padding: '10px 18px', display: 'flex', gap: 8, alignItems: 'center' }}
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Class
        </button>
      </div>

      <div className="classes-stats">
        <div className="classes-stat-card">
          <div className="classes-stat-icon orange">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Total Classes</span>
            <h2>{classes.length}</h2>
            <p>All your classes</p>
          </div>
        </div>

        <div className="classes-stat-card">
          <div className="classes-stat-icon green">
            <Activity size={21} />
          </div>
          <div>
            <span>Scheduled</span>
            <h2>{scheduledCount}</h2>
            <p>Open for booking</p>
          </div>
        </div>

        <div className="classes-stat-card">
          <div className="classes-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Booked Spots</span>
            <h2>{totalBooked}</h2>
            <p>Across scheduled classes</p>
          </div>
        </div>

        <div className="classes-stat-card">
          <div className="classes-stat-icon yellow">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
            <p>Finished sessions</p>
          </div>
        </div>
      </div>

      <div className="classes-toolbar">
        <div className="classes-toolbar-title">
          <h2>All Classes</h2>
          <span>{filteredClasses.length} classes found</span>
        </div>

        <div className="classes-controls">
          <div className="classes-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search classes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="classes-filter-label">
            <Filter size={16} />
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
            >
              {filters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="classes-grid">{renderCards()}</div>

      {selectedClass && (
        <div
          className="class-modal-overlay"
          onClick={() => setSelectedClass(null)}
        >
          <div
            className="class-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="class-modal-header">
              <div>
                <span>CLASS DETAILS</span>
                <h2>{selectedClass.name}</h2>
              </div>

              <button
                onClick={() => setSelectedClass(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="class-modal-status">
              <span className={`class-status ${selectedClass.status?.toLowerCase()}`}>
                {getStatusIcon(selectedClass.status)}
                {selectedClass.status}
              </span>
              <span>{Number(selectedClass.price || 0).toLocaleString()} EGP</span>
            </div>

            <p className="class-modal-description">
              {selectedClass.description}
            </p>

            <div className="class-modal-details">
              <div>
                <CalendarDays size={19} />
                <span>Start Time</span>
                <strong>{formatDateTime(selectedClass.startTime)}</strong>
              </div>

              <div>
                <Clock size={19} />
                <span>End Time</span>
                <strong>{formatDateTime(selectedClass.endTime)}</strong>
              </div>

              <div>
                <Users size={19} />
                <span>Booked</span>
                <strong>{selectedClass.bookedCount} / {selectedClass.capacity}</strong>
              </div>
            </div>

            <button
              className="class-modal-close"
              onClick={() => setSelectedClass(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showModal && (
        <div className="class-modal-overlay" onClick={closeModal}>
          <div className="class-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="class-modal-header">
              <div>
                <span>{editingClass ? 'UPDATE CLASS' : 'NEW CLASS'}</span>
                <h2>{editingClass ? 'Edit Class' : 'Add New Class'}</h2>
              </div>
              <button onClick={closeModal} aria-label="Close">×</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
              <input
                placeholder="Class name (e.g. Yoga)"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
                style={{ padding: 10, borderRadius: 8, background: '#171923', color: '#fff', border: '1px solid #30323b' }}
              />
              <input
                placeholder="Description"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                style={{ padding: 10, borderRadius: 8, background: '#171923', color: '#fff', border: '1px solid #30323b' }}
              />
              <label style={{ fontSize: 12, color: '#9ca3af' }}>Start Time</label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                required
                style={{ padding: 10, borderRadius: 8, background: '#171923', color: '#fff', border: '1px solid #30323b' }}
              />
              <label style={{ fontSize: 12, color: '#9ca3af' }}>End Time</label>
              <input
                type="datetime-local"
                value={formData.endTime}
                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                min={formData.startTime || undefined}
                required
                style={{ padding: 10, borderRadius: 8, background: '#171923', color: '#fff', border: '1px solid #30323b' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  type="number"
                  min="1"
                  placeholder="Capacity"
                  value={formData.capacity}
                  onChange={e => setFormData({ ...formData, capacity: e.target.value })}
                  required
                  style={{ padding: 10, borderRadius: 8, background: '#171923', color: '#fff', border: '1px solid #30323b' }}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price (EGP)"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  required
                  style={{ padding: 10, borderRadius: 8, background: '#171923', color: '#fff', border: '1px solid #30323b' }}
                />
              </div>

              {actionError && <small style={{ color: '#ff6b6b' }}>{actionError}</small>}

              <button type="submit" className="class-modal-close" disabled={saving}>
                {saving ? 'Saving...' : editingClass ? 'Save Changes' : 'Create Class'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyClasses
