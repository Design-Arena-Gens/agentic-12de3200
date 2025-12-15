'use client'

import { useState, useEffect } from 'react'
import { Ticket, WorkflowRule, ApprovalRequest, SLAStatus } from './types'
import TicketForm from './components/TicketForm'
import TicketList from './components/TicketList'
import WorkflowRules from './components/WorkflowRules'
import ApprovalQueue from './components/ApprovalQueue'
import SLADashboard from './components/SLADashboard'
import { processTicketWorkflow, checkSLA } from './lib/workflow-engine'
import { Workflow, GitBranch, CheckCircle, AlertCircle } from 'lucide-react'

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [workflowRules, setWorkflowRules] = useState<WorkflowRule[]>([
    {
      id: '1',
      name: 'Critical Issue Auto-Escalation',
      priority: 'critical',
      category: 'incident',
      action: 'escalate',
      assignTo: 'senior-team',
      autoApprove: false,
      enabled: true
    },
    {
      id: '2',
      name: 'Low Priority Auto-Assign',
      priority: 'low',
      category: 'request',
      action: 'assign',
      assignTo: 'support-team',
      autoApprove: true,
      enabled: true
    },
    {
      id: '3',
      name: 'High Priority Requires Approval',
      priority: 'high',
      category: 'change',
      action: 'request-approval',
      assignTo: 'manager',
      autoApprove: false,
      enabled: true
    }
  ])
  const [approvalQueue, setApprovalQueue] = useState<ApprovalRequest[]>([])
  const [activeTab, setActiveTab] = useState<'tickets' | 'workflows' | 'approvals' | 'sla'>('tickets')

  useEffect(() => {
    const interval = setInterval(() => {
      setTickets(prevTickets =>
        prevTickets.map(ticket => ({
          ...ticket,
          slaStatus: checkSLA(ticket)
        }))
      )
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleCreateTicket = (ticketData: Omit<Ticket, 'id' | 'status' | 'createdAt' | 'slaStatus' | 'history'>) => {
    const newTicket: Ticket = {
      ...ticketData,
      id: `TKT-${Date.now()}`,
      status: 'open',
      createdAt: new Date(),
      slaStatus: 'on-track',
      history: [{
        timestamp: new Date(),
        action: 'created',
        user: 'System',
        details: 'Ticket created'
      }]
    }

    const processedTicket = processTicketWorkflow(newTicket, workflowRules)

    if (processedTicket.requiresApproval) {
      const approval: ApprovalRequest = {
        id: `APR-${Date.now()}`,
        ticketId: processedTicket.id,
        requestedBy: processedTicket.requester,
        requestedAt: new Date(),
        status: 'pending',
        approver: processedTicket.assignedTo || 'manager'
      }
      setApprovalQueue(prev => [...prev, approval])
    }

    setTickets(prev => [processedTicket, ...prev])
  }

  const handleApproval = (approvalId: string, approved: boolean) => {
    setApprovalQueue(prev =>
      prev.map(approval =>
        approval.id === approvalId
          ? { ...approval, status: approved ? 'approved' : 'rejected', resolvedAt: new Date() }
          : approval
      )
    )

    const approval = approvalQueue.find(a => a.id === approvalId)
    if (approval) {
      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === approval.ticketId
            ? {
                ...ticket,
                status: approved ? 'in-progress' : 'rejected',
                history: [
                  ...ticket.history,
                  {
                    timestamp: new Date(),
                    action: approved ? 'approved' : 'rejected',
                    user: approval.approver,
                    details: approved ? 'Approval granted' : 'Approval denied'
                  }
                ]
              }
            : ticket
        )
      )
    }
  }

  const handleUpdateTicket = (ticketId: string, updates: Partial<Ticket>) => {
    setTickets(prev =>
      prev.map(ticket =>
        ticket.id === ticketId
          ? {
              ...ticket,
              ...updates,
              history: [
                ...ticket.history,
                {
                  timestamp: new Date(),
                  action: 'updated',
                  user: 'System',
                  details: `Status changed to ${updates.status || ticket.status}`
                }
              ]
            }
          : ticket
      )
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 flex items-center gap-3">
            <Workflow className="w-10 h-10 text-indigo-600" />
            ITSM Workflow Automator
          </h1>
          <p className="text-gray-600 mt-2">Automated ticket routing, approval workflows, and SLA management</p>
        </div>

        <div className="mb-6 flex gap-2 border-b border-gray-300">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'tickets'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <GitBranch className="w-4 h-4 inline mr-2" />
            Tickets
          </button>
          <button
            onClick={() => setActiveTab('workflows')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'workflows'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Workflow className="w-4 h-4 inline mr-2" />
            Workflows
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'approvals'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <CheckCircle className="w-4 h-4 inline mr-2" />
            Approvals
            {approvalQueue.filter(a => a.status === 'pending').length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {approvalQueue.filter(a => a.status === 'pending').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('sla')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'sla'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <AlertCircle className="w-4 h-4 inline mr-2" />
            SLA Dashboard
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {activeTab === 'tickets' && (
            <>
              <div className="lg:col-span-1">
                <TicketForm onSubmit={handleCreateTicket} />
              </div>
              <div className="lg:col-span-2">
                <TicketList
                  tickets={tickets}
                  onUpdateTicket={handleUpdateTicket}
                />
              </div>
            </>
          )}

          {activeTab === 'workflows' && (
            <div className="lg:col-span-3">
              <WorkflowRules
                rules={workflowRules}
                onUpdateRules={setWorkflowRules}
              />
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="lg:col-span-3">
              <ApprovalQueue
                approvals={approvalQueue}
                tickets={tickets}
                onApprove={handleApproval}
              />
            </div>
          )}

          {activeTab === 'sla' && (
            <div className="lg:col-span-3">
              <SLADashboard tickets={tickets} />
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
