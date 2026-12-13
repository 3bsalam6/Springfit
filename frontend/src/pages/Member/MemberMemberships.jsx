import { useCallback, useState } from 'react'
import { CreditCard, CheckCircle, RefreshCw, Ban } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { plansService } from '../../services/plansService'
import { subscriptionsService } from '../../services/subscriptionsService'
import { useFetch } from '../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../components/StatusMessage'
import '../Admin/Plans/Plans.css'
import '../Admin/Subscriptions/Subscriptions.css'

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function MemberMemberships() {
  const { user } = useAuth()
  const userId = user?.id

  const plansState = useFetch(plansService.getAll)
  const fetchMyMemberships = useCallback(
    () => (userId ? subscriptionsService.getByUser(userId) : []),
    [userId]
  )
  const subsState = useFetch(fetchMyMemberships)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const activePlans = plansState.data.filter(p => p.active)
  const myMemberships = subsState.data

  const handleSubscribe = async (planId) => {
    setSaving(true)
    setActionError('')
    setActionMessage('')
    try {
      await subscriptionsService.subscribe({ userId: user.id, planId })
      setActionMessage('Subscribed successfully!')
      await subsState.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleRenew = async (membershipId) => {
    setSaving(true)
    setActionError('')
    setActionMessage('')
    try {
      await subscriptionsService.renew(membershipId)
      setActionMessage('Membership renewed successfully!')
      await subsState.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (membershipId) => {
    setSaving(true)
    setActionError('')
    setActionMessage('')
    try {
      await subscriptionsService.cancel(membershipId)
      setActionMessage('Membership cancelled.')
      await subsState.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (plansState.loading || subsState.loading) {
    return <LoadingState text="Loading membership plans..." />
  }

  if (plansState.error) {
    return <ErrorState message={plansState.error} onRetry={plansState.reload} />
  }

  return (
    <div className="plans-page">
      <div className="plans-header">
        <div>
          <h1>Memberships & Plans</h1>
          <p>Subscribe to an active plan or manage your current membership</p>
        </div>
      </div>

      {actionError && <ErrorState message={actionError} />}
      {actionMessage && (
        <div style={{ padding: '12px 16px', marginBottom: 18, borderRadius: 10, background: 'rgba(34,197,94,0.12)', color: '#4ade80' }}>
          {actionMessage}
        </div>
      )}

      <div className="plans-section-title">
        <div>
          <h2>Available Plans</h2>
          <p>Choose a plan to subscribe</p>
        </div>
        <span>{activePlans.length} Active Plans</span>
      </div>

      <div className="plans-grid" style={{ marginBottom: 32 }}>
        {activePlans.map(plan => (
          <div className="membership-card" key={plan.id}>
            <div className="membership-card-top">
              <div className="membership-icon">
                <CreditCard size={23} />
              </div>
              <span className="plan-status active">Active</span>
            </div>

            <h3>{plan.name}</h3>
            <p className="plan-description">{plan.durationInDays} days full access</p>

            <div className="plan-price">
              <h2>{Number(plan.price).toLocaleString()} <span>EGP</span></h2>
              <p>{plan.durationInDays} Days</p>
            </div>

            <div className="plan-actions">
              <button
                className="edit-plan-btn"
                disabled={saving}
                onClick={() => handleSubscribe(plan.id)}
              >
                <CheckCircle size={16} />
                {saving ? 'Processing...' : 'Subscribe'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="subscriptions-table-section">
        <div className="subscriptions-table-header">
          <div>
            <h2>My Memberships</h2>
            <p>Your active and past subscriptions</p>
          </div>
          <span className="subscriptions-count">{myMemberships.length} Total</span>
        </div>

        <div className="subscriptions-table-wrapper">
          <table className="subscriptions-table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {myMemberships.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: 24, color: '#9ca3af' }}>
                    You have no memberships yet. Subscribe to a plan above.
                  </td>
                </tr>
              ) : (
                myMemberships.map(sub => (
                  <tr key={sub.id}>
                    <td><span className="subscription-plan-name">{sub.planName}</span></td>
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
                            onClick={() => handleRenew(sub.id)}
                            disabled={saving}
                            title="Renew membership"
                          >
                            <RefreshCw size={16} />
                          </button>
                        )}
                        {sub.status === 'ACTIVE' && (
                          <button
                            className="subscription-delete"
                            onClick={() => handleCancel(sub.id)}
                            disabled={saving}
                            title="Cancel membership"
                          >
                            <Ban size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default MemberMemberships
