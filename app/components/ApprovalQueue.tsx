import { ApprovalRequest, Ticket } from '../types'
import { CheckCircle, XCircle, Clock } from 'lucide-react'

interface ApprovalQueueProps {
  approvals: ApprovalRequest[]
  tickets: Ticket[]
  onApprove: (approvalId: string, approved: boolean) => void
}

export default function ApprovalQueue({ approvals, tickets, onApprove }: ApprovalQueueProps) {
  const getTicket = (ticketId: string) => tickets.find(t => t.id === ticketId)

  const pendingApprovals = approvals.filter(a => a.status === 'pending')
  const completedApprovals = approvals.filter(a => a.status !== 'pending')

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <CheckCircle className="w-6 h-6" />
        Approval Queue
      </h2>

      {pendingApprovals.length === 0 && completedApprovals.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No approval requests yet.</p>
      ) : (
        <>
          {pendingApprovals.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                Pending Approvals ({pendingApprovals.length})
              </h3>
              <div className="space-y-4">
                {pendingApprovals.map((approval) => {
                  const ticket = getTicket(approval.ticketId)
                  if (!ticket) return null

                  return (
                    <div
                      key={approval.id}
                      className="border-2 border-amber-300 bg-amber-50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-mono text-sm text-gray-600">{approval.id}</span>
                            <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-semibold">
                              Pending Review
                            </span>
                          </div>
                          <h4 className="text-lg font-semibold text-gray-800 mb-1">
                            {ticket.title}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>Requested by: <strong>{approval.requestedBy}</strong></span>
                            <span>Approver: <strong>{approval.approver}</strong></span>
                            <span>Ticket: <strong>{ticket.id}</strong></span>
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            Requested: {new Date(approval.requestedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() => onApprove(approval.id, true)}
                          className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors font-semibold"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Approve
                        </button>
                        <button
                          onClick={() => onApprove(approval.id, false)}
                          className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors font-semibold"
                        >
                          <XCircle className="w-5 h-5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {completedApprovals.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Completed Approvals ({completedApprovals.length})
              </h3>
              <div className="space-y-3">
                {completedApprovals.map((approval) => {
                  const ticket = getTicket(approval.ticketId)
                  if (!ticket) return null

                  return (
                    <div
                      key={approval.id}
                      className={`border rounded-lg p-4 ${
                        approval.status === 'approved'
                          ? 'border-green-200 bg-green-50'
                          : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-mono text-xs text-gray-600">{approval.id}</span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                                approval.status === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {approval.status === 'approved' ? (
                                <CheckCircle className="w-3 h-3" />
                              ) : (
                                <XCircle className="w-3 h-3" />
                              )}
                              {approval.status}
                            </span>
                          </div>
                          <h4 className="font-semibold text-gray-800 mb-1">{ticket.title}</h4>
                          <div className="text-xs text-gray-600">
                            <span>Ticket: {ticket.id}</span> ·
                            <span className="ml-2">Approver: {approval.approver}</span> ·
                            <span className="ml-2">
                              {approval.resolvedAt && new Date(approval.resolvedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
