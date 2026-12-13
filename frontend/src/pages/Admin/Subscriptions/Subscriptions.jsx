import { useMemo, useState } from 'react'
import {
  Plus, Search, Pencil, Trash2, X,
  CreditCard, CheckCircle, Clock, AlertCircle
} from 'lucide-react'
import { subscriptionsService } from '../../../services/subscriptionsService'
import { usersService } from '../../../services/usersService'
import { plansService } from '../../../services/plansService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Subscriptions.css'

const emptyForm = {
  memberId: '',
  planId: '',
  startDate: '',
  endDate: ''
}

const getStatus = (endDate) => {
  if (!endDate) return 'Active'

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const end = new Date(`${endDate}T00:00:00`)
  const difference = Math.ceil((end - today) / (1000 * 60 * 60 * 24))

  if (difference < 0) return 'Expired'
  if (difference <= 7) return 'Expiring Soon'
  return 'Active'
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
  const membersState = useFetch(usersService.getAll)
  const plansState = useFetch(plansService.getAll)

  const loading = subs.loading || membersState.loading || plansState.loading
  const error = subs.error || membersState.error || plansState.error

  const reloadAll = () => {
    subs.reload()
    membersState.reload()
    plansState.reload()
  }

  const members = membersState.data
  const plans = plansState.data

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingSubscription, setEditingSubscription] = useState(null)
  const [deletingSubscription, setDeletingSubscription] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const subscriptions = useMemo(
    () => subs.data.map(sub => ({ ...sub, status: getStatus(sub.endDate) })),
    [subs.data]
  )

  const activeCount = subscriptions.filter(sub => sub.status === 'Active').length
  const expiredCount = subscriptions.filter(sub => sub.status === 'Expired').length
  const expiringCount = subscriptions.filter(sub => sub.status === 'Expiring Soon').length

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
    setEditingSubscription(null)
    setFormData(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const openEditModal = (subscription) => {
    setEditingSubscription(subscription)
    setFormData({
      memberId: String(subscription.memberId ?? ''),
      planId: String(subscription.planId ?? ''),
      startDate: subscription.startDate,
      endDate: subscription.endDate
    })
    setActionError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingSubscription(null)
    setFormData(emptyForm)
    setActionError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const selectedMember = members.find(m => String(m.id) === formData.memberId)
    const selectedPlan = plans.find(p => String(p.id) === formData.planId)

    if (!selectedMember || !selectedPlan) return

    const payload = {
      memberId: selectedMember.id,
      planId: selectedPlan.id,
      startDate: formData.startDate,
      endDate: formData.endDate
    }

    setSaving(true)
    setActionError('')

    try {
      if (editingSubscription) {
        await subscriptionsService.update(editingSubscription.id, payload)
      } else {
        await subscriptionsService.create(payload)
      }

      closeModal()
      await subs.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    setActionError('')

    try {
      await subscriptionsService.remove(deletingSubscription.id)
      setDeletingSubscription(null)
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
          <span className={`subscription-status ${sub.status.toLowerCase().replace(' ', '-')}`}>
            {sub.status}
          </span>
        </td>

        <td>
          <div className="subscription-actions">
            <button
              className="subscription-edit"
              onClick={() => openEditModal(sub)}
              title="Edit subscription"
            >
              <Pencil size={16} />
            </button>

            <button
              className="subscription-delete"
              onClick={() => {
                setActionError('')
                setDeletingSubscription(sub)
              }}
              title="Delete subscription"
            >
              <Trash2 size={16} />
            </button>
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
          <p>Track and manage your members' subscriptions</p>
        </div>

        <button className="add-subscription-btn" onClick={openAddModal}>
          <Plus size={19} />
          Add Subscription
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
            <p>Expiring Soon</p>
            <h2>{expiringCount}</h2>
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
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Expiring Soon">Expiring Soon</option>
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
                <h2>{editingSubscription ? 'Edit Subscription' : 'Add Subscription'}</h2>
                <p>Fill in the subscription information</p>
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
                  name="memberId"
                  value={formData.memberId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a member</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name}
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
                  <option value="">Select a plan</option>
                  {plans.map(plan => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} - {Number(plan.price).toLocaleString()} EGP
                    </option>
                  ))}
                </select>
              </div>

              <div className="subscription-form-row">
                <div className="subscription-form-group">
                  <label htmlFor="sub-start">Start Date</label>
                  <input
                    id="sub-start"
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="subscription-form-group">
                  <label htmlFor="sub-end">End Date</label>
                  <input
                    id="sub-end"
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    min={formData.startDate || undefined}
                    required
                  />
                </div>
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
                  {saving
                    ? 'Saving...'
                    : editingSubscription ? 'Save Changes' : 'Add Subscription'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {deletingSubscription && (
        <div
          className="subscription-modal-overlay"
          onClick={() => setDeletingSubscription(null)}
        >
          <div
            className="subscription-delete-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="subscription-delete-icon">
              <Trash2 size={25} />
            </div>

            <h2>Delete Subscription?</h2>
            <p>
              Are you sure you want to delete the subscription for
              <strong> {deletingSubscription.memberName}</strong>?
              This action cannot be undone.
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="subscription-modal-actions">
              <button
                className="subscription-cancel-btn"
                onClick={() => setDeletingSubscription(null)}
              >
                Cancel
              </button>

              <button
                className="subscription-confirm-delete"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default SubscriptionsPage