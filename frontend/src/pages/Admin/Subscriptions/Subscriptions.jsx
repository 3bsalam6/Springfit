import { useMemo, useState } from 'react'
import {
  Plus, Search, RefreshCw, Ban, X,
  CreditCard, CheckCircle, Clock, AlertCircle
} from 'lucide-react'
import { subscriptionsService } from '../../../services/subscriptionsService'
import { usersService } from '../../../services/usersService'
import { plansService } from '../../../services/plansService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Subscriptions.css'

const emptyForm = {
  userId: '',
  planId: ''
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function SubscriptionsPage() {
  const subs = useFetch(subscriptionsService.getAll)
  const usersState = useFetch(usersService.getAll)
  const plansState = useFetch(plansService.getAll)

  const loading = subs.loading || usersState.loading || plansState.loading
  const error = subs.error || usersState.error || plansState.error

  const reloadAll = () => {
    subs.reload()
    usersState.reload()
    plansState.reload()
  }

  const users = usersState.data
  const activePlans = plansState.data.filter(p => p.active)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [cancellingSubscription, setCancellingSubscription] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const subscriptions = useMemo(() => {
    const planMap = new Map(plansState.data.map(p => [p.id, p]))
    return subs.data.map(sub => ({
      ...sub,
      price: planMap.get(sub.planId)?.price ?? 0
    }))
  }, [subs.data, plansState.data])

  const activeCount = subscriptions.filter(sub => sub.status === 'ACTIVE').length
  const expiredCount = subscriptions.filter(sub => sub.status === 'EXPIRED').length
  const cancelledCount = subscriptions.filter(sub => sub.status === 'CANCELLED').length

  const filteredSubscriptions = subscriptions.filter(sub => {
    const value = searchTerm.toLowerCase()
    const matchesSearch =
      sub.memberName?.toLowerCase().includes(value) ||
      sub.memberEmail?.toLowerCase().includes(value) ||
      sub.planName?.toLowerCase().includes(value)

    const matchesStatus =
      statusFilter === 'All' || sub.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const openAddModal = () => {
    setFormData(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setFormData(emptyForm)
    setActionError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setActionError('')

    try {
      await subscriptionsService.subscribe({
        userId: Number(formData.userId),
        planId: Number(formData.planId)
      })
      closeModal()
      await subs.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleRenew = async (sub) => {
    setSaving(true)
    setActionError('')

    try {
      await subscriptionsService.renew(sub.id)
      await subs.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async () => {
    setSaving(true)
    setActionError('')

    try {
      await subscriptionsService.cancel(cancellingSubscription.id)
      setCancellingSubscription(null)
      await subs.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="7"><LoadingState text="Loading subscriptions..." /></td>
        </tr>
      )
    }

    if (error) {
      return (
        <tr>
          <td colSpan="7"><ErrorState message={error} onRetry={reloadAll} /></td>
        </tr>
      )
    }

    if (filteredSubscriptions.length === 0) {
      return (
        <tr>
          <td colSpan="7">
            <div className="no-subscriptions">
              <CreditCard size={35} />
              <h3>No Subscriptions Found</h3>
              <p>Try changing your search or filter.</p>
            </div>
          </td>
        </tr>
      )
    }

    return filteredSubscriptions.map(sub => (
      <tr key={sub.id}>
        <td>
          <div className="subscription-member">
            <div className="member-avatar">
              {sub.memberName?.charAt(0)}
            </div>
            <div>
              <strong>{sub.memberName}</strong>
              <span>{sub.memberEmail}</span>
            </div>
          </div>
        </td>

        <td>
          <span className="subscription-plan-name">
            {sub.planName}
          </span>
        </td>

        <td className="subscription-price">
          {Number(sub.price).toLocaleString()} EGP
        </td>

        <td>{formatDate(sub.startDate)}</td>
        <td>{formatDate(sub.endDate)}</td>

        <td>
          <span className={`subscription-status ${sub.status?.toLowerCase()}`}>
            {sub.status}
          </span>
        </td>

        <td>
          <div className="subscription-actions">
            {sub.status !== 'ACTIVE' && (
              <button
                className="subscription-edit"
                onClick={() => handleRenew(sub)}
                title="Renew subscription"
                disabled={saving}
              >
                <RefreshCw size={16} />
              </button>
            )}

            {sub.status === 'ACTIVE' && (
              <button
                className="subscription-delete"
                onClick={() => {
                  setActionError('')
                  setCancellingSubscription(sub)
                }}
                title="Cancel subscription"
              >
                <Ban size={16} />
              </button>
            )}
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <div className="subscriptions-page">

      <div className="subscriptions-header">
        <div>
          <h1>Subscriptions</h1>
          <p>Track, subscribe, renew, and cancel user memberships</p>
        </div>

        <button className="add-subscription-btn" onClick={openAddModal}>
          <Plus size={19} />
          New Subscription
        </button>
      </div>

      <div className="subscription-stats">

        <div className="subscription-stat-card">
          <div className="subscription-stat-icon orange">
            <CreditCard size={22} />
          </div>
          <div>
            <p>Total Subscriptions</p>
            <h2>{subscriptions.length}</h2>
          </div>
        </div>

        <div className="subscription-stat-card">
          <div className="subscription-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Active</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="subscription-stat-card">
          <div className="subscription-stat-icon red">
            <AlertCircle size={22} />
          </div>
          <div>
            <p>Expired</p>
            <h2>{expiredCount}</h2>
          </div>
        </div>

        <div className="subscription-stat-card">
          <div className="subscription-stat-icon yellow">
            <Clock size={22} />
          </div>
          <div>
            <p>Cancelled</p>
            <h2>{cancelledCount}</h2>
          </div>
        </div>

      </div>

      <div className="subscriptions-table-section">

        <div className="subscriptions-table-header">
          <div>
            <h2>All Subscriptions</h2>
            <p>View and manage member subscription details</p>
          </div>
          <span className="subscriptions-count">
            {filteredSubscriptions.length} Results
          </span>
        </div>

        {actionError && !showModal && !cancellingSubscription && (
          <ErrorState message={actionError} />
        )}

        <div className="subscriptions-toolbar">
          <div className="subscription-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by member, email or plan..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="subscription-filter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="subscriptions-table-wrapper">
          <table className="subscriptions-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Plan</th>
                <th>Price</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>{renderTableBody()}</tbody>
          </table>
        </div>

      </div>

      {showModal && (
        <div className="subscription-modal-overlay" onClick={closeModal}>
          <div
            className="subscription-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="subscription-modal-header">
              <div>
                <h2>Subscribe Member</h2>
                <p>Start and end dates are calculated automatically from plan duration</p>
              </div>

              <button className="subscription-close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="subscription-form-group">
                <label htmlFor="sub-member">Member</label>
                <select
                  id="sub-member"
                  name="userId"
                  value={formData.userId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a user</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.fullName} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="subscription-form-group">
                <label htmlFor="sub-plan">Membership Plan</label>
                <select
                  id="sub-plan"
                  name="planId"
                  value={formData.planId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select an active plan</option>
                  {activePlans.map(plan => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} - {Number(plan.price).toLocaleString()} EGP ({plan.durationInDays} days)
                    </option>
                  ))}
                </select>
              </div>

              {actionError && (
                <div className="subscription-form-group">
                  <small style={{ color: '#ff6b6b' }}>{actionError}</small>
                </div>
              )}

              <div className="subscription-modal-actions">
                <button
                  type="button"
                  className="subscription-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="subscription-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {cancellingSubscription && (
        <div
          className="subscription-modal-overlay"
          onClick={() => setCancellingSubscription(null)}
        >
          <div
            className="subscription-delete-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="subscription-delete-icon">
              <Ban size={25} />
            </div>

            <h2>Cancel Subscription?</h2>
            <p>
              Cancel membership for
              <strong> {cancellingSubscription.memberName}</strong>?
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="subscription-modal-actions">
              <button
                className="subscription-cancel-btn"
                onClick={() => setCancellingSubscription(null)}
              >
                Keep Active
              </button>

              <button
                className="subscription-confirm-delete"
                onClick={handleCancel}
                disabled={saving}
              >
                {saving ? 'Cancelling...' : 'Cancel Membership'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default SubscriptionsPage
