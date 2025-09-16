import React from 'react';
import { Plus, X, ChevronDown } from 'lucide-react';
import { Rule, RuleGroup } from '../../types';

interface RuleBuilderProps {
  rules: RuleGroup;
  onChange: (rules: RuleGroup) => void;
}

const fieldOptions = [
  { value: 'totalSpend', label: 'Total Spend', type: 'number' },
  { value: 'visits', label: 'Number of Visits', type: 'number' },
  { value: 'lastVisit', label: 'Last Visit', type: 'date' },
  { value: 'createdAt', label: 'Customer Since', type: 'date' },
];

const operatorOptions = {
  number: [
    { value: '>', label: 'Greater than' },
    { value: '<', label: 'Less than' },
    { value: '>=', label: 'Greater than or equal' },
    { value: '<=', label: 'Less than or equal' },
    { value: '=', label: 'Equal to' },
    { value: '!=', label: 'Not equal to' },
  ],
  date: [
    { value: 'before', label: 'Before' },
    { value: 'after', label: 'After' },
    { value: 'within_days', label: 'Within last X days' },
  ],
};

export const RuleBuilder: React.FC<RuleBuilderProps> = ({ rules, onChange }) => {
  const addRule = (parentId?: string) => {
    const newRule: Rule = {
      id: Date.now().toString(),
      field: 'totalSpend',
      operator: '>',
      value: 0,
      type: 'condition',
    };

    const updatedRules = { ...rules };
    if (parentId) {
      const parent = findGroup(updatedRules, parentId);
      if (parent) {
        parent.children.push(newRule);
      }
    } else {
      updatedRules.children.push(newRule);
    }
    
    onChange(updatedRules);
  };

  const addGroup = (parentId?: string) => {
    const newGroup: RuleGroup = {
      id: Date.now().toString(),
      operator: 'AND',
      type: 'group',
      children: [],
    };

    const updatedRules = { ...rules };
    if (parentId) {
      const parent = findGroup(updatedRules, parentId);
      if (parent) {
        parent.children.push(newGroup);
      }
    } else {
      updatedRules.children.push(newGroup);
    }
    
    onChange(updatedRules);
  };

  const removeItem = (itemId: string) => {
    const updatedRules = { ...rules };
    removeFromGroup(updatedRules, itemId);
    onChange(updatedRules);
  };

  const updateRule = (ruleId: string, updates: Partial<Rule>) => {
    const updatedRules = { ...rules };
    const rule = findRule(updatedRules, ruleId);
    if (rule) {
      Object.assign(rule, updates);
    }
    onChange(updatedRules);
  };

  const updateGroup = (groupId: string, updates: Partial<RuleGroup>) => {
    const updatedRules = { ...rules };
    const group = findGroup(updatedRules, groupId);
    if (group) {
      Object.assign(group, updates);
    }
    onChange(updatedRules);
  };

  const findRule = (group: RuleGroup, ruleId: string): Rule | null => {
    for (const child of group.children) {
      if (child.type === 'condition' && child.id === ruleId) {
        return child as Rule;
      } else if (child.type === 'group') {
        const found = findRule(child as RuleGroup, ruleId);
        if (found) return found;
      }
    }
    return null;
  };

  const findGroup = (group: RuleGroup, groupId: string): RuleGroup | null => {
    if (group.id === groupId) return group;
    
    for (const child of group.children) {
      if (child.type === 'group') {
        const found = findGroup(child as RuleGroup, groupId);
        if (found) return found;
      }
    }
    return null;
  };

  const removeFromGroup = (group: RuleGroup, itemId: string): boolean => {
    const index = group.children.findIndex(child => child.id === itemId);
    if (index !== -1) {
      group.children.splice(index, 1);
      return true;
    }
    
    for (const child of group.children) {
      if (child.type === 'group' && removeFromGroup(child as RuleGroup, itemId)) {
        return true;
      }
    }
    return false;
  };

  const renderRule = (rule: Rule, depth: number = 0) => {
    const field = fieldOptions.find(f => f.value === rule.field);
    const operators = field ? operatorOptions[field.type as keyof typeof operatorOptions] : operatorOptions.number;

    return (
      <div key={rule.id} className={`bg-white border border-gray-200 rounded-lg p-4 ml-${depth * 4}`}>
        <div className="flex items-center space-x-3">
          <select
            value={rule.field}
            onChange={(e) => updateRule(rule.id, { field: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {fieldOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={rule.operator}
            onChange={(e) => updateRule(rule.id, { operator: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {operators.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <input
            type={field?.type === 'number' ? 'number' : field?.type === 'date' ? 'date' : 'text'}
            value={rule.value}
            onChange={(e) => updateRule(rule.id, { 
              value: field?.type === 'number' ? Number(e.target.value) : e.target.value 
            })}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-0 flex-1"
            placeholder="Enter value"
          />

          <button
            onClick={() => removeItem(rule.id)}
            className="text-red-500 hover:text-red-700 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const renderGroup = (group: RuleGroup, depth: number = 0) => {
    return (
      <div key={group.id} className={`border-l-2 border-gray-300 pl-4 ml-${depth * 4}`}>
        <div className="flex items-center justify-between mb-3">
          <select
            value={group.operator}
            onChange={(e) => updateGroup(group.id, { operator: e.target.value as 'AND' | 'OR' })}
            className="bg-blue-100 text-blue-800 border border-blue-200 rounded-md px-3 py-1 text-sm font-medium"
          >
            <option value="AND">AND</option>
            <option value="OR">OR</option>
          </select>
          
          {depth > 0 && (
            <button
              onClick={() => removeItem(group.id)}
              className="text-red-500 hover:text-red-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-3">
          {group.children.map(child => 
            child.type === 'condition' 
              ? renderRule(child as Rule, depth + 1)
              : renderGroup(child as RuleGroup, depth + 1)
          )}
        </div>

        <div className="flex items-center space-x-2 mt-3">
          <button
            onClick={() => addRule(group.id)}
            className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-800"
          >
            <Plus className="w-4 h-4" />
            <span>Add Condition</span>
          </button>
          <button
            onClick={() => addGroup(group.id)}
            className="flex items-center space-x-1 text-sm text-green-600 hover:text-green-800"
          >
            <Plus className="w-4 h-4" />
            <span>Add Group</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Audience Rules</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => addRule()}
            className="flex items-center space-x-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rule</span>
          </button>
          <button
            onClick={() => addGroup()}
            className="flex items-center space-x-1 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Group</span>
          </button>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        {rules.children.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No rules defined yet</p>
            <button
              onClick={() => addRule()}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Add Your First Rule
            </button>
          </div>
        ) : (
          renderGroup(rules)
        )}
      </div>
    </div>
  );
};