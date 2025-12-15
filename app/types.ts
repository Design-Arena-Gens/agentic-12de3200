export type TicketPriority = 'low' | 'medium' | 'high' | 'critical'
export type TicketCategory = 'incident' | 'request' | 'change' | 'problem'
export type TicketStatus = 'open' | 'in-progress' | 'pending-approval' | 'resolved' | 'closed' | 'rejected'
export type WorkflowAction = 'assign' | 'escalate' | 'request-approval' | 'auto-resolve'
export type SLAStatus = 'on-track' | 'at-risk' | 'breached'

export interface Ticket {
  id: string
  title: string
  description: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  requester: string
  assignedTo?: string
  createdAt: Date
  resolvedAt?: Date
  slaStatus: SLAStatus
  requiresApproval?: boolean
  history: TicketHistory[]
}

export interface TicketHistory {
  timestamp: Date
  action: string
  user: string
  details: string
}

export interface WorkflowRule {
  id: string
  name: string
  priority?: TicketPriority
  category?: TicketCategory
  action: WorkflowAction
  assignTo?: string
  autoApprove: boolean
  enabled: boolean
}

export interface ApprovalRequest {
  id: string
  ticketId: string
  requestedBy: string
  requestedAt: Date
  status: 'pending' | 'approved' | 'rejected'
  approver: string
  resolvedAt?: Date
}
