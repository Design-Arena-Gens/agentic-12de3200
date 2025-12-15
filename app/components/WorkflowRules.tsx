import { WorkflowRule } from '../types'
import { Settings, ToggleLeft, ToggleRight } from 'lucide-react'

interface WorkflowRulesProps {
  rules: WorkflowRule[]
  onUpdateRules: (rules: WorkflowRule[]) => void
}

export default function WorkflowRules({ rules, onUpdateRules }: WorkflowRulesProps) {
  const toggleRule = (ruleId: string) => {
    onUpdateRules(
      rules.map(rule =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
      )
    )
  }

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'assign': return 'bg-blue-100 text-blue-800'
      case 'escalate': return 'bg-red-100 text-red-800'
      case 'request-approval': return 'bg-amber-100 text-amber-800'
      case 'auto-resolve': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Settings className="w-6 h-6" />
        Workflow Rules
      </h2>
      <p className="text-gray-600 mb-6">
        Configure automated actions based on ticket properties. Rules are evaluated in order when a ticket is created.
      </p>

      <div className="space-y-4">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`border rounded-lg p-4 transition-all ${
              rule.enabled ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200 bg-gray-50 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{rule.name}</h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  {rule.priority && (
                    <span className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-medium">
                      Priority: {rule.priority}
                    </span>
                  )}
                  {rule.category && (
                    <span className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-medium">
                      Category: {rule.category}
                    </span>
                  )}
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getActionBadge(rule.action)}`}>
                    Action: {rule.action}
                  </span>
                  {rule.assignTo && (
                    <span className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-medium">
                      Assign to: {rule.assignTo}
                    </span>
                  )}
                  {rule.autoApprove && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                      Auto-approve
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => toggleRule(rule.id)}
                className="ml-4 flex items-center gap-2 px-3 py-1 rounded transition-colors"
              >
                {rule.enabled ? (
                  <>
                    <ToggleRight className="w-6 h-6 text-indigo-600" />
                    <span className="text-sm font-medium text-indigo-600">Enabled</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-6 h-6 text-gray-400" />
                    <span className="text-sm font-medium text-gray-400">Disabled</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-sm text-gray-600 bg-white rounded p-3 border border-gray-200">
              <strong>Rule Logic:</strong> When a ticket is created with
              {rule.priority && ` priority="${rule.priority}"`}
              {rule.priority && rule.category && ' and'}
              {rule.category && ` category="${rule.category}"`}
              , the system will <strong>{rule.action}</strong>
              {rule.assignTo && ` to "${rule.assignTo}"`}.
              {rule.autoApprove && ' This action will be automatically approved.'}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">How Workflow Rules Work</h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Rules are evaluated when a new ticket is created</li>
          <li>Multiple matching rules can be applied to a single ticket</li>
          <li>Escalation rules automatically change priority to critical</li>
          <li>Approval rules pause the ticket until approved/rejected</li>
          <li>Auto-resolve rules immediately close matching tickets</li>
        </ul>
      </div>
    </div>
  )
}
