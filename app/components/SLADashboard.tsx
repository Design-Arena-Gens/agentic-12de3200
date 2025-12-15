import { Ticket } from '../types'
import { TrendingUp, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { getSLATimeRemaining } from '../lib/workflow-engine'

interface SLADashboardProps {
  tickets: Ticket[]
}

export default function SLADashboard({ tickets }: SLADashboardProps) {
  const activeTickets = tickets.filter(t => t.status !== 'resolved' && t.status !== 'closed')

  const onTrack = activeTickets.filter(t => t.slaStatus === 'on-track').length
  const atRisk = activeTickets.filter(t => t.slaStatus === 'at-risk').length
  const breached = activeTickets.filter(t => t.slaStatus === 'breached').length

  const complianceRate = activeTickets.length > 0
    ? ((onTrack / activeTickets.length) * 100).toFixed(1)
    : '100.0'

  const criticalTickets = activeTickets.filter(t => t.priority === 'critical')
  const highTickets = activeTickets.filter(t => t.priority === 'high')

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          SLA Dashboard
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-green-800">On Track</span>
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-900">{onTrack}</div>
            <div className="text-xs text-green-700 mt-1">Meeting SLA targets</div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 border border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-amber-800">At Risk</span>
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div className="text-3xl font-bold text-amber-900">{atRisk}</div>
            <div className="text-xs text-amber-700 mt-1">{'> 75% time elapsed'}</div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border border-red-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-red-800">Breached</span>
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-3xl font-bold text-red-900">{breached}</div>
            <div className="text-xs text-red-700 mt-1">Past SLA deadline</div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4 border border-indigo-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-indigo-800">Compliance</span>
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="text-3xl font-bold text-indigo-900">{complianceRate}%</div>
            <div className="text-xs text-indigo-700 mt-1">SLA compliance rate</div>
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">SLA Targets</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-gray-50 rounded p-3 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">Critical</div>
              <div className="text-lg font-bold text-gray-800">4 hours</div>
            </div>
            <div className="bg-gray-50 rounded p-3 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">High</div>
              <div className="text-lg font-bold text-gray-800">8 hours</div>
            </div>
            <div className="bg-gray-50 rounded p-3 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">Medium</div>
              <div className="text-lg font-bold text-gray-800">24 hours</div>
            </div>
            <div className="bg-gray-50 rounded p-3 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">Low</div>
              <div className="text-lg font-bold text-gray-800">72 hours</div>
            </div>
          </div>
        </div>
      </div>

      {(criticalTickets.length > 0 || highTickets.length > 0) && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            High Priority Active Tickets
          </h3>

          <div className="space-y-3">
            {[...criticalTickets, ...highTickets].map((ticket) => (
              <div
                key={ticket.id}
                className={`border rounded-lg p-4 ${
                  ticket.slaStatus === 'breached'
                    ? 'border-red-300 bg-red-50'
                    : ticket.slaStatus === 'at-risk'
                    ? 'border-amber-300 bg-amber-50'
                    : 'border-green-300 bg-green-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-gray-600">{ticket.id}</span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          ticket.priority === 'critical'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {ticket.priority}
                      </span>
                      <span className="px-2 py-1 bg-white rounded text-xs font-medium">
                        {ticket.status}
                      </span>
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-1">{ticket.title}</h4>
                    <div className="text-sm text-gray-600 flex items-center gap-3">
                      <span>Requester: {ticket.requester}</span>
                      {ticket.assignedTo && <span>Assigned: {ticket.assignedTo}</span>}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div
                      className={`text-sm font-semibold ${
                        ticket.slaStatus === 'breached'
                          ? 'text-red-700'
                          : ticket.slaStatus === 'at-risk'
                          ? 'text-amber-700'
                          : 'text-green-700'
                      }`}
                    >
                      {getSLATimeRemaining(ticket)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {ticket.slaStatus === 'breached' && 'SLA Breached'}
                      {ticket.slaStatus === 'at-risk' && 'At Risk'}
                      {ticket.slaStatus === 'on-track' && 'On Track'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTickets.length === 0 && (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">All Clear!</h3>
          <p className="text-gray-600">No active tickets requiring attention.</p>
        </div>
      )}
    </div>
  )
}
