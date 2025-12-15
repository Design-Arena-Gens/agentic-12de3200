import { Ticket, WorkflowRule, SLAStatus } from '../types'

const SLA_TARGETS = {
  critical: 4 * 60 * 60 * 1000, // 4 hours
  high: 8 * 60 * 60 * 1000, // 8 hours
  medium: 24 * 60 * 60 * 1000, // 24 hours
  low: 72 * 60 * 60 * 1000 // 72 hours
}

export function processTicketWorkflow(ticket: Ticket, rules: WorkflowRule[]): Ticket {
  const matchingRules = rules.filter(rule =>
    rule.enabled &&
    (!rule.priority || rule.priority === ticket.priority) &&
    (!rule.category || rule.category === ticket.category)
  )

  let updatedTicket = { ...ticket }

  for (const rule of matchingRules) {
    switch (rule.action) {
      case 'assign':
        updatedTicket.assignedTo = rule.assignTo
        updatedTicket.history.push({
          timestamp: new Date(),
          action: 'auto-assigned',
          user: 'System',
          details: `Assigned to ${rule.assignTo} by rule: ${rule.name}`
        })
        break

      case 'escalate':
        updatedTicket.assignedTo = rule.assignTo
        updatedTicket.priority = 'critical'
        updatedTicket.history.push({
          timestamp: new Date(),
          action: 'escalated',
          user: 'System',
          details: `Escalated to ${rule.assignTo} by rule: ${rule.name}`
        })
        break

      case 'request-approval':
        updatedTicket.status = 'pending-approval'
        updatedTicket.requiresApproval = true
        updatedTicket.assignedTo = rule.assignTo
        updatedTicket.history.push({
          timestamp: new Date(),
          action: 'approval-requested',
          user: 'System',
          details: `Approval requested from ${rule.assignTo} by rule: ${rule.name}`
        })
        break

      case 'auto-resolve':
        if (rule.autoApprove) {
          updatedTicket.status = 'resolved'
          updatedTicket.resolvedAt = new Date()
          updatedTicket.history.push({
            timestamp: new Date(),
            action: 'auto-resolved',
            user: 'System',
            details: `Auto-resolved by rule: ${rule.name}`
          })
        }
        break
    }
  }

  return updatedTicket
}

export function checkSLA(ticket: Ticket): SLAStatus {
  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    return 'on-track'
  }

  const now = new Date().getTime()
  const createdAt = new Date(ticket.createdAt).getTime()
  const elapsed = now - createdAt
  const target = SLA_TARGETS[ticket.priority]

  const percentElapsed = (elapsed / target) * 100

  if (elapsed >= target) {
    return 'breached'
  } else if (percentElapsed >= 75) {
    return 'at-risk'
  } else {
    return 'on-track'
  }
}

export function getSLATimeRemaining(ticket: Ticket): string {
  const target = SLA_TARGETS[ticket.priority]
  const elapsed = new Date().getTime() - new Date(ticket.createdAt).getTime()
  const remaining = target - elapsed

  if (remaining <= 0) {
    const overdue = Math.abs(remaining)
    const hours = Math.floor(overdue / (60 * 60 * 1000))
    const minutes = Math.floor((overdue % (60 * 60 * 1000)) / (60 * 1000))
    return `Overdue by ${hours}h ${minutes}m`
  }

  const hours = Math.floor(remaining / (60 * 60 * 1000))
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000))
  return `${hours}h ${minutes}m remaining`
}
