import { useState } from 'react'
import {
  Plus, Search, Pencil, Ban, X,
  Dumbbell, Users, CalendarDays, Clock,
  CheckCircle, DollarSign
} from 'lucide-react'
import { classesService } from '../../../services/classesService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Classes.css'

const emptyForm = {
  name: '',
  description: '',
  startTime: '',
  endTime: '',
  capacity: '20',
  price: '150'
}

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

function ClassesPage() {
  const { data: classes, loading, error, reload } = useFetch(classesService.getAll)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [cancellingClass, setCancellingClass] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const scheduledCount = classes.filter(item => item.status === 'SCHEDULED').length
  const totalBookings = classes.reduce(
    (total, item) => total + Number(item.bookedCount || 0), 0
  )
  const totalCapacity = classes.reduce(
    (total, item) => total + Number(item.capacity || 0), 0
  )

  const filteredClasses = classes.filter(item => {
    const value = searchTerm.toLowerCase()
    const matchesSearch =
      item.name?.toLowerCase().includes(value) ||
      item.description?.toLowerCase().includes(value)

    const matchesStatus =
      statusFilter === 'All' || item.status === statusFilter

    return matchesSearch && matchesStatus
  })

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

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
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

  const handleCancelClass = async () => {
    setSaving(true)
    setActionError('')

    try {
      await classesService.cancel(cancellingClass.id)
      setCancellingClass(null)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const renderCards = () => {
    if (loading) return <LoadingState text="Loading classes..." />
    if (error) return <ErrorState message={error} onRetry={reload} />

    if (filteredClasses.length === 0) {
      return (
        <div className="classes-empty">
          <Dumbbell size={38} />
          <h3>No Classes Found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )
    }

    return filteredClasses.map(item => {
      const bookings = Number(item.bookedCount || 0)
      const capacity = Number(item.capacity || 0)

      return (
        <div className="class-card" key={item.id}>

          <div className="class-card-top">
            <div className="class-type-icon">
              <Dumbbell size={23} />
            </div>

            <span className={`class-status ${item.status?.toLowerCase()}`}>
              {item.status}
            </span>
          </div>

          <div className="class-card-title">
            <h3>{item.name}</h3>
            <span>Coach #{item.coachId}</span>
          </div>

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

            {item.description && (
              <div>
                <span>{item.description}</span>
              </div>
            )}
          </div>

          <div className="class-capacity">
            <div className="capacity-heading">
              <span>Bookings</span>
              <strong>{bookings}/{capacity}</strong>
            </div>

            <div className="capacity-track">
              <div
                className="capacity-fill"
                style={{
                  width: `${capacity ? Math.min((bookings / capacity) * 100, 100) : 0}%`
                }}
              />
            </div>

            <p>{Math.max(capacity - bookings, 0)} spots available</p>
          </div>

          <div className="class-card-actions">
            <button
              className="class-edit-btn"
              onClick={() => openEditModal(item)}
            >
              <Pencil size={15} />
              Edit
            </button>

            {item.status === 'SCHEDULED' && (
              <button
                className="class-delete-btn"
                onClick={() => {
                  setActionError('')
                  setCancellingClass(item)
                }}
                title="Cancel class"
              >
                <Ban size={16} />
              </button>
            )}
          </div>

        </div>
      )
    })
  }

  return (
    <div className="classes-page">

      <div className="classes-header">
        <div>
          <h1>Classes</h1>
          <p>Manage gym classes, schedules and availability</p>
        </div>

        <button className="add-class-btn" onClick={openAddModal}>
          <Plus size={19} />
          Add New Class
        </button>
      </div>

      <div className="classes-stats">

        <div className="class-stat-card">
          <div className="class-stat-icon orange">
            <Dumbbell size={22} />
          </div>
          <div>
            <p>Total Classes</p>
            <h2>{classes.length}</h2>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Scheduled Classes</p>
            <h2>{scheduledCount}</h2>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <p>Total Capacity</p>
            <h2>{totalCapacity}</h2>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon yellow">
            <CalendarDays size={22} />
          </div>
          <div>
            <p>Total Bookings</p>
            <h2>{totalBookings}</h2>
          </div>
        </div>

      </div>

      <div className="classes-section">

        <div className="classes-section-header">
          <div>
            <h2>All Classes</h2>
            <p>View and manage your gym classes</p>
          </div>

          <span>{filteredClasses.length} Classes</span>
        </div>

        <div className="classes-toolbar">
          <div className="class-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by class name or description..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="class-filter"
          >
            <option value="All">All Status</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="classes-grid">{renderCards()}</div>
      </div>

      {showModal && (
        <div className="class-modal-overlay" onClick={closeModal}>
          <div className="class-modal" onClick={e => e.stopPropagation()}>

            <div className="class-modal-header">
              <div>
                <h2>{editingClass ? 'Edit Class' : 'Add New Class'}</h2>
                <p>Enter the class schedule and details</p>
              </div>

              <button className="class-close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="class-form-group">
                <label htmlFor="class-name">Class Name</label>
                <input
                  id="class-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Yoga"
                  required
                />
              </div>

              <div className="class-form-group">
                <label htmlFor="class-description">Description</label>
                <input
                  id="class-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="e.g. Beginner yoga session"
                />
              </div>

              <div className="class-form-row">
                <div className="class-form-group">
                  <label htmlFor="class-start">Start Time</label>
                  <input
                    id="class-start"
                    type="datetime-local"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="class-form-group">
                  <label htmlFor="class-end">End Time</label>
                  <input
                    id="class-end"
                    type="datetime-local"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    min={formData.startTime || undefined}
                    required
                  />
                </div>
              </div>

              <div className="class-form-row">
                <div className="class-form-group">
                  <label htmlFor="class-capacity">Capacity</label>
                  <input
                    id="class-capacity"
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>

                <div className="class-form-group">
                  <label htmlFor="class-price">Price (EGP)</label>
                  <input
                    id="class-price"
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {actionError && (
                <div className="class-form-group">
                  <small style={{ color: '#ff6b6b' }}>{actionError}</small>
                </div>
              )}

              <div className="class-modal-actions">
                <button
                  type="button"
                  className="class-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="class-save-btn" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : editingClass ? 'Save Changes' : 'Add Class'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {cancellingClass && (
        <div
          className="class-modal-overlay"
          onClick={() => setCancellingClass(null)}
        >
          <div
            className="class-delete-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="class-delete-icon">
              <Ban size={25} />
            </div>

            <h2>Cancel Class?</h2>

            <p>
              Are you sure you want to cancel
              <strong> {cancellingClass.name}</strong>?
              Its status will be set to CANCELLED.
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="class-modal-actions">
              <button
                className="class-cancel-btn"
                onClick={() => setCancellingClass(null)}
              >
                Keep Class
              </button>

              <button
                className="class-confirm-delete"
                onClick={handleCancelClass}
                disabled={saving}
              >
                {saving ? 'Cancelling...' : 'Cancel Class'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default ClassesPage
