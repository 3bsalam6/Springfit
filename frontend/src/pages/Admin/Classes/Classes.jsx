import { useState } from 'react'
import {
  Plus, Search, Pencil, Trash2, X,
  Dumbbell, Users, CalendarDays, Clock,
  CheckCircle, MapPin
} from 'lucide-react'
import { classesService } from '../../../services/classesService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Classes.css'

const emptyForm = {
  name: '',
  category: '',
  date: '',
  time: '',
  duration: '',
  capacity: '',
  location: '',
  status: 'Active'
}

const formatDate = (date) => {
  if (!date) return ''

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function ClassesPage() {
  const { data: classes, loading, error, reload } = useFetch(classesService.getAll)

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [deletingClass, setDeletingClass] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  
  const activeCount = classes.filter(item => item.status === 'Active').length

  const totalBookings = classes.reduce(
    (total, item) => total + Number(item.bookings || 0), 0
  )

  const totalCapacity = classes.reduce(
    (total, item) => total + Number(item.capacity || 0), 0
  )

  const filteredClasses = classes.filter(item => {
    const value = searchTerm.toLowerCase()

    const matchesSearch =
      item.name?.toLowerCase().includes(value) ||
      item.category?.toLowerCase().includes(value) ||
      item.location?.toLowerCase().includes(value)

    const matchesCategory =
      categoryFilter === 'All' || item.category === categoryFilter

    const matchesStatus =
      statusFilter === 'All' || item.status === statusFilter

    return matchesSearch && matchesCategory && matchesStatus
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
      name: item.name,
      category: item.category,
      date: item.date,
      time: item.time,
      duration: String(item.duration),
      capacity: String(item.capacity),
      location: item.location,
      status: item.status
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
      ...formData,
      duration: Number(formData.duration),
      capacity: Number(formData.capacity)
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

  const toggleStatus = async (item) => {
    try {
      await classesService.update(item.id, {
        ...item,
        status: item.status === 'Active' ? 'Inactive' : 'Active'
      })
      await reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    setActionError('')

    try {
      await classesService.remove(deletingClass.id)
      setDeletingClass(null)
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
      const bookings = Number(item.bookings || 0)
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
            <span>{item.category}</span>
          </div>

          <div className="class-info-list">

            <div>
              <CalendarDays size={16} />
              <span>{formatDate(item.date)}</span>
            </div>

            <div>
              <Clock size={16} />
              <span>{item.time} · {item.duration} min</span>
            </div>

            <div>
              <MapPin size={16} />
              <span>{item.location}</span>
            </div>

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

            <button
              className="class-toggle-btn"
              onClick={() => toggleStatus(item)}
            >
              {item.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>

            <button
              className="class-delete-btn"
              onClick={() => {
                setActionError('')
                setDeletingClass(item)
              }}
              title="Delete class"
            >
              <Trash2 size={16} />
            </button>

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
            <p>Active Classes</p>
            <h2>{activeCount}</h2>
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
              placeholder="Search by class, category or location..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="class-filter"
          >
            <option value="All">All Categories</option>
            <option value="Cardio">Cardio</option>
            <option value="Strength">Strength</option>
            <option value="Flexibility">Flexibility</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="class-filter"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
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
                <p>Enter the class information below</p>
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

              <div className="class-form-row">
                <div className="class-form-group">
                  <label htmlFor="class-category">Category</label>
                  <select
                    id="class-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Cardio">Cardio</option>
                    <option value="Strength">Strength</option>
                    <option value="Flexibility">Flexibility</option>
                  </select>
                </div>

                <div className="class-form-group">
                  <label htmlFor="class-location">Location</label>
                  <input
                    id="class-location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Studio A"
                    required
                  />
                </div>
              </div>

              <div className="class-form-row">
                <div className="class-form-group">
                  <label htmlFor="class-date">Date</label>
                  <input
                    id="class-date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="class-form-group">
                  <label htmlFor="class-time">Time</label>
                  <input
                    id="class-time"
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="class-form-row">
                <div className="class-form-group">
                  <label htmlFor="class-duration">Duration (Minutes)</label>
                  <input
                    id="class-duration"
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>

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
              </div>

              <div className="class-form-group">
                <label htmlFor="class-status">Status</label>
                <select
                  id="class-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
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

      
      {deletingClass && (
        <div
          className="class-modal-overlay"
          onClick={() => setDeletingClass(null)}
        >
          <div
            className="class-delete-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="class-delete-icon">
              <Trash2 size={25} />
            </div>

            <h2>Delete Class?</h2>

            <p>
              Are you sure you want to delete
              <strong> {deletingClass.name}</strong>?
              This action cannot be undone.
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="class-modal-actions">
              <button
                className="class-cancel-btn"
                onClick={() => setDeletingClass(null)}
              >
                Cancel
              </button>

              <button
                className="class-confirm-delete"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Deleting...' : 'Delete Class'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default ClassesPage