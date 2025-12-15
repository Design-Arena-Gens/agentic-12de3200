import { Ticket } from '../types'
import { Clock, User, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import { getSLATimeRemaining } from '../lib/workflow-engine'

interface TicketListProps {
  tickets: Ticket[]
  onUpdateTicket: (ticketId: string, updates: Partial<Ticket>) => void
}

export default function TicketList({ tickets, onUpdateTicket }: TicketListProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'low': return 'bg-green-100 text-green-800 border-green-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800'
      case 'in-progress': return 'bg-purple-100 text-purple-800'
      case 'pending-approval': return 'bg-amber-100 text-amber-800'
      case 'resolved': return 'bg-green-100 text-green-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSLAIcon = (status: string) => {
    switch (status) {
      case 'on-track': return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'at-risk': return <AlertCircle className="w-4 h-4 text-orange-600" />
      case 'breached': return <XCircle className="w-4 h-4 text-red-600" />
      default: return null
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Active Tickets</h2>
      <div className="space-y-4">
        {tickets.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No tickets yet. Create your first ticket!</p>
        ) : (
          tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-sm text-gray-600">{ticket.id}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                    <span className={`px-2 py-1 rounded border text-xs font-semibold ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{ticket.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{ticket.requester}</span>
                </div>
                {ticket.assignedTo && (
                  <div className="flex items-center gap-1">
                    <span className="text-gray-400">→</span>
                    <span className="font-medium">{ticket.assignedTo}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(ticket.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getSLAIcon(ticket.slaStatus)}
                  <span className="text-sm text-gray-600">
                    {getSLATimeRemaining(ticket)}
                  </span>
                </div>

                {ticket.status !== 'resolved' && ticket.status !== 'closed' && ticket.status !== 'pending-approval' && (
                  <div className="flex gap-2">
                    {ticket.status === 'open' && (
                      <button
                        onClick={() => onUpdateTicket(ticket.id, { status: 'in-progress' })}
                        className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 transition-colors"
                      >
                        Start Work
                      </button>
                    )}
                    {ticket.status === 'in-progress' && (
                      <button
                        onClick={() => onUpdateTicket(ticket.id, { status: 'resolved', resolvedAt: new Date() })}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                )}
              </div>

              {ticket.history.length > 1 && (
                <details className="mt-3 pt-3 border-t border-gray-200">
                  <summary className="text-sm font-medium text-gray-700 cursor-pointer">
                    History ({ticket.history.length} events)
                  </summary>
                  <div className="mt-2 space-y-1">
                    {ticket.history.map((event, idx) => (
                      <div key={idx} className="text-xs text-gray-600 flex gap-2">
                        <span className="text-gray-400">{new Date(event.timestamp).toLocaleString()}</span>
                        <span className="font-medium">{event.action}</span>
                        <span>by {event.user}</span>
                        <span className="text-gray-500">- {event.details}</span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
