import { useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  Clock,
  Users,
  MapPin,
  Dumbbell,
  Activity,
  CheckCircle2,
  Clock3,
  XCircle,
  ArrowUpRight,
  Filter
} from 'lucide-react'
import { classesService } from '../../../services/classesService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './MyClasses.css'

const filters = ['All', 'Active', 'Pending', 'Completed', 'Cancelled']
const colors = ['orange', 'blue', 'purple']

const getPercent = (members, capacity) =>
  capacity ? Math.min(Math.round((members / capacity) * 100), 100) : 0

function MyClasses() {
  const { data: classes, loading, error, reload } = useFetch(classesService.getMine)

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selectedClass, setSelectedClass] = useState(null)

  const filteredClasses = useMemo(() => {
    const value = searchTerm.toLowerCase()

    return classes.filter((item) => {
      const matchesSearch =
        item.name?.toLowerCase().includes(value) ||
        item.category?.toLowerCase().includes(value)

      const matchesFilter =
        activeFilter === 'All' || item.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [classes, searchTerm, activeFilter])

  const activeCount = classes.filter((item) => item.status === 'Active').length
  const pendingCount = classes.filter((item) => item.status === 'Pending').length
  const totalMembers = classes
    .filter((item) => item.status === 'Active')
    .reduce((total, item) => total + Number(item.members || 0), 0)

  const getStatusIcon = (status) => {
    if (status === 'Active') return <CheckCircle2 size={15} />
    if (status === 'Pending') return <Clock3 size={15} />
    if (status === 'Completed') return <CheckCircle2 size={15} />
    return <XCircle size={15} />
  }

  const getColor = (item, index) => item.color || colors[index % colors.length]

  const renderCards = () => {
    if (loading) return <LoadingState text="Loading your classes..." />
    if (error) return <ErrorState message={error} onRetry={reload} />

    if (filteredClasses.length === 0) {
      return (
        <div className="classes-empty">
          <Dumbbell size={35} />
          <h3>No classes found</h3>
          <p>Try changing your search or selected filter.</p>
        </div>
      )
    }

    return filteredClasses.map((item, index) => {
      const color = getColor(item, index)

      return (
        <div className="my-class-card" key={item.id}>
          <div className={`class-card-top ${color}`}>
            <div className="class-card-category">
              <Dumbbell size={15} />
              {item.category}
            </div>

            <span className={`class-status ${item.status?.toLowerCase()}`}>
              {getStatusIcon(item.status)}
              {item.status}
            </span>
          </div>

          <div className="class-card-body">
            <h3>{item.name}</h3>
            <p className="class-description">{item.description}</p>

            <div className="class-info-list">
              <div>
                <CalendarDays size={16} />
                <span>{item.day}</span>
              </div>

              <div>
                <Clock size={16} />
                <span>{item.time}</span>
              </div>

              <div>
                <MapPin size={16} />
                <span>{item.location}</span>
              </div>

              <div>
                <Users size={16} />
                <span>{item.members} / {item.capacity} Members</span>
              </div>
            </div>

            <div className="class-capacity">
              <div className="class-capacity-heading">
                <span>Class Capacity</span>
                <strong>{getPercent(item.members, item.capacity)}%</strong>
              </div>

              <div className="class-capacity-track">
                <div
                  className={`class-capacity-fill ${color}`}
                  style={{ width: `${getPercent(item.members, item.capacity)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="class-card-footer">
            <span>{item.duration} session</span>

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
          <p>Manage your classes and keep track of your sessions.</p>
        </div>

        <div className="classes-heading-icon">
          <Dumbbell size={25} />
        </div>
      </div>

      <div className="classes-stats">
        <div className="classes-stat-card">
          <div className="classes-stat-icon orange">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Total Classes</span>
            <h2>{classes.length}</h2>
            <p>All your assigned classes</p>
          </div>
        </div>

        <div className="classes-stat-card">
          <div className="classes-stat-icon green">
            <Activity size={21} />
          </div>
          <div>
            <span>Active Classes</span>
            <h2>{activeCount}</h2>
            <p>Currently assigned to you</p>
          </div>
        </div>

        <div className="classes-stat-card">
          <div className="classes-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Active Members</span>
            <h2>{totalMembers}</h2>
            <p>Across your active classes</p>
          </div>
        </div>

        <div className="classes-stat-card">
          <div className="classes-stat-icon yellow">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pending Classes</span>
            <h2>{pendingCount}</h2>
            <p>Waiting for approval</p>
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
              <span>{selectedClass.category}</span>
            </div>

            <p className="class-modal-description">
              {selectedClass.description}
            </p>

            <div className="class-modal-details">
              <div>
                <CalendarDays size={19} />
                <span>Day</span>
                <strong>{selectedClass.day}</strong>
              </div>

              <div>
                <Clock size={19} />
                <span>Time</span>
                <strong>{selectedClass.time}</strong>
              </div>

              <div>
                <MapPin size={19} />
                <span>Location</span>
                <strong>{selectedClass.location}</strong>
              </div>

              <div>
                <Users size={19} />
                <span>Members</span>
                <strong>{selectedClass.members} / {selectedClass.capacity}</strong>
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
    </div>
  )
}

export default MyClasses