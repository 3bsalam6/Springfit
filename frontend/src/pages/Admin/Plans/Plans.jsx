import { useState } from 'react'
import {
  Plus, Pencil, Trash2, X, CreditCard,
  CheckCircle, Layers, DollarSign
} from 'lucide-react'
import { plansService } from '../../../services/plansService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Plans.css'

const emptyForm = {
  name: '',
  price: '',
  duration: '',
  description: '',
  features: '',
  status: 'Active'
}

function PlansPage() {
  const { data: plans, loading, error, reload } = useFetch(plansService.getAll)

  const [showModal, setShowModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [deletingPlan, setDeletingPlan] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const activePlans = plans.filter(plan => plan.status === 'Active').length
  const highestPrice = plans.length
    ? Math.max(...plans.map(plan => Number(plan.price)))
    : 0

  const openAddModal = () => {
    setEditingPlan(null)
    setFormData(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const openEditModal = (plan) => {
    setEditingPlan(plan)
    setFormData({
      name: plan.name,
      price: plan.price,
      duration: plan.duration,
      description: plan.description,
      features: (plan.features || []).join(', '),
      status: plan.status
    })
    setActionError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingPlan(null)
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
      price: Number(formData.price),
      features: formData.features
        .split(',')
        .map(feature => feature.trim())
        .filter(Boolean)
    }

    setSaving(true)
    setActionError('')

    try {
      if (editingPlan) {
        await plansService.update(editingPlan.id, payload)
      } else {
        await plansService.create(payload)
      }

      closeModal()
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (plan) => {
    try {
      await plansService.update(plan.id, {
        ...plan,
        status: plan.status === 'Active' ? 'Inactive' : 'Active'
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
      await plansService.remove(deletingPlan.id)
      setDeletingPlan(null)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const renderPlans = () => {
    if (loading) return <LoadingState text="Loading plans..." />
    if (error) return <ErrorState message={error} onRetry={reload} />

    if (plans.length === 0) {
      return (
        <div className="empty-plans">
          <CreditCard size={40} />
          <h3>No Membership Plans</h3>
          <p>Add your first membership plan to get started.</p>
        </div>
      )
    }

    return plans.map(plan => (
      <div className="membership-card" key={plan.id}>

        <div className="membership-card-top">
          <div className="membership-icon">
            <CreditCard size={23} />
          </div>

          <span className={`plan-status ${plan.status?.toLowerCase()}`}>
            {plan.status}
          </span>
        </div>

        <h3>{plan.name}</h3>
        <p className="plan-description">{plan.description}</p>

        <div className="plan-price">
          <h2>{Number(plan.price).toLocaleString()} <span>EGP</span></h2>
          <p>{plan.duration}</p>
        </div>

        <div className="plan-features">
          <h4>What's included</h4>

          {(plan.features || []).map((feature, index) => (
            <div className="feature-item" key={index}>
              <CheckCircle size={16} />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <div className="plan-actions">
          <button
            className="edit-plan-btn"
            onClick={() => openEditModal(plan)}
          >
            <Pencil size={16} />
            Edit
          </button>

          <button
            className="toggle-plan-btn"
            onClick={() => toggleStatus(plan)}
          >
            {plan.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>

          <button
            className="delete-plan-btn"
            onClick={() => {
              setActionError('')
              setDeletingPlan(plan)
            }}
            title="Delete plan"
          >
            <Trash2 size={17} />
          </button>
        </div>

      </div>
    ))
  }

  return (
    <div className="plans-page">

      <div className="plans-header">
        <div>
          <h1>Membership Plans</h1>
          <p>Manage your gym membership packages</p>
        </div>

        <button className="add-plan-btn" onClick={openAddModal}>
          <Plus size={19} />
          Add New Plan
        </button>
      </div>

      <div className="plans-stats">

        <div className="plan-stat-card">
          <div className="stat-icon orange">
            <Layers size={22} />
          </div>
          <div>
            <p>Total Plans</p>
            <h2>{plans.length}</h2>
          </div>
        </div>

        <div className="plan-stat-card">
          <div className="stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Active Plans</p>
            <h2>{activePlans}</h2>
          </div>
        </div>

        <div className="plan-stat-card">
          <div className="stat-icon blue">
            <CreditCard size={22} />
          </div>
          <div>
            <p>Inactive Plans</p>
            <h2>{plans.length - activePlans}</h2>
          </div>
        </div>

        <div className="plan-stat-card">
          <div className="stat-icon yellow">
            <DollarSign size={22} />
          </div>
          <div>
            <p>Highest Price</p>
            <h2>{highestPrice.toLocaleString()} EGP</h2>
          </div>
        </div>

      </div>

      <div className="plans-section-title">
        <div>
          <h2>Available Plans</h2>
          <p>Choose and manage your membership packages</p>
        </div>
        <span>{plans.length} Plans</span>
      </div>

      {!loading && !error && actionError && !showModal && !deletingPlan && (
        <ErrorState message={actionError} />
      )}

      <div className="plans-grid">{renderPlans()}</div>

      {showModal && (
        <div className="plan-modal-overlay" onClick={closeModal}>
          <div className="plan-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <div>
                <h2>{editingPlan ? 'Edit Plan' : 'Add New Plan'}</h2>
                <p>Enter the membership plan details</p>
              </div>

              <button className="close-modal-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="plan-form-group">
                <label htmlFor="plan-name">Plan Name</label>
                <input
                  id="plan-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Gold Membership"
                  required
                />
              </div>

              <div className="plan-form-row">
                <div className="plan-form-group">
                  <label htmlFor="plan-price">Price (EGP)</label>
                  <input
                    id="plan-price"
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    min="1"
                    required
                  />
                </div>

                <div className="plan-form-group">
                  <label htmlFor="plan-duration">Duration</label>
                  <select
                    id="plan-duration"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select duration</option>
                    <option value="1 Week">1 Week</option>
                    <option value="1 Month">1 Month</option>
                    <option value="3 Months">3 Months</option>
                    <option value="6 Months">6 Months</option>
                    <option value="12 Months">12 Months</option>
                  </select>
                </div>
              </div>

              <div className="plan-form-group">
                <label htmlFor="plan-description">Description</label>
                <input
                  id="plan-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Short description"
                  required
                />
              </div>

              <div className="plan-form-group">
                <label htmlFor="plan-features">Features</label>
                <textarea
                  id="plan-features"
                  name="features"
                  value={formData.features}
                  onChange={handleChange}
                  placeholder="Separate features with commas"
                  rows="3"
                  required
                />
                <small>Example: Gym access, Locker access, Group classes</small>
              </div>

              <div className="plan-form-group">
                <label htmlFor="plan-status">Status</label>
                <select
                  id="plan-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {actionError && (
                <div className="plan-form-group">
                  <small style={{ color: '#ff6b6b' }}>{actionError}</small>
                </div>
              )}

              <div className="plan-modal-actions">
                <button type="button" className="cancel-plan-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="save-plan-btn" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : editingPlan ? 'Save Changes' : 'Add Plan'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {deletingPlan && (
        <div className="plan-modal-overlay" onClick={() => setDeletingPlan(null)}>
          <div className="delete-plan-modal" onClick={e => e.stopPropagation()}>
            <div className="delete-icon">
              <Trash2 size={25} />
            </div>
            <h2>Delete Membership Plan?</h2>
            <p>
              Are you sure you want to delete <strong>{deletingPlan.name}</strong>?
              This action cannot be undone.
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="plan-modal-actions">
              <button
                className="cancel-plan-btn"
                onClick={() => setDeletingPlan(null)}
              >
                Cancel
              </button>
              <button
                className="confirm-delete-btn"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Deleting...' : 'Delete Plan'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default PlansPage