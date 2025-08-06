import React from 'react';
import { X, Globe, Flag, Zap, Code, FileText, AlertTriangle, Hash, Shield } from 'lucide-react';
import { CustomNode, RuleNodeData, ConditionNodeData, CountryNodeData } from '../types/rules';
import { getFlagEmoji } from '../utils/countryUtils';

interface RuleDetailsPanelProps {
  node: CustomNode | null;
  onClose: () => void;
}

const RuleDetailsPanel: React.FC<RuleDetailsPanelProps> = ({ node, onClose }) => {
  if (!node) return null;

  const renderRuleDetails = (data: RuleNodeData) => {
    const rule = data.rule;
    const priority = data.priority;
    const eventType = data.eventType;

    const getPriorityColor = (priority: number) => {
      if (priority >= 80) return 'text-red-600 bg-red-50 border-red-200';
      if (priority >= 60) return 'text-orange-600 bg-orange-50 border-orange-200';
      if (priority >= 40) return 'text-blue-600 bg-blue-50 border-blue-200';
      return 'text-gray-600 bg-gray-50 border-gray-200';
    };

    const getEventTypeColor = (eventType: string) => {
      switch (eventType.toLowerCase()) {
        case 'require':
          return 'text-green-700 bg-green-50 border-green-200';
        case 'forbid':
          return 'text-red-700 bg-red-50 border-red-200';
        case 'permit':
          return 'text-blue-700 bg-blue-50 border-blue-200';
        default:
          return 'text-purple-700 bg-purple-50 border-purple-200';
      }
    };

    return (
      <div className="space-y-6">
        {/* Rule ID and Priority */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-500">Rule ID</span>
            <p className="font-mono text-sm text-gray-900">{rule.rule_id || node.id}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(priority)}`}>
            Priority {priority}
          </div>
        </div>

        {/* Rule Text */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <FileText className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Rule Description</span>
          </div>
          <p className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3 leading-relaxed">
            {rule.rule_text || 'No description available'}
          </p>
        </div>

        {/* Event */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Action</span>
          </div>
          <div className={`p-3 rounded-lg border ${getEventTypeColor(eventType)}`}>
            <div className="font-medium text-sm mb-1">{eventType.toUpperCase()}</div>
            {rule.event.params && Object.keys(rule.event.params).length > 0 && (
              <div className="text-xs opacity-75">
                <pre className="font-mono">{JSON.stringify(rule.event.params, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>

        {/* Geographic Scope */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Globe className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Geographic Scope</span>
          </div>
          
          {/* Applicable Countries */}
          <div className="mb-3">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Applicable Countries</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {rule.applies_to_countries?.length ? (
                rule.applies_to_countries.map((country: string, index: number) => (
                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {country}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-500 italic">No specific countries</span>
              )}
            </div>
          </div>

          {/* Adequacy Countries */}
          {rule.adequacy_countries && rule.adequacy_countries.length > 0 && (
            <div>
              <div className="flex items-center space-x-1 mb-1">
                <Flag className="w-3 h-3 text-green-600" />
                <span className="text-xs text-gray-500 uppercase tracking-wide">Adequacy Countries</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {rule.adequacy_countries.map((country: string, index: number) => (
                  <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                    {country}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Raw JSON */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Raw Rule JSON</span>
            </div>
          </div>
          <details className="group">
            <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
              Show JSON structure
            </summary>
            <pre className="mt-2 p-3 bg-gray-900 text-gray-100 text-xs rounded-lg overflow-x-auto">
              {JSON.stringify(rule, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    );
  };

  const renderConditionDetails = (data: ConditionNodeData) => {
    const condition = data.condition;

    return (
      <div className="space-y-6">
        {/* Condition ID */}
        <div>
          <span className="text-sm text-gray-500">Condition ID</span>
          <p className="font-mono text-sm text-gray-900">{node.id}</p>
        </div>

        {/* Readable Text */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Code className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-gray-700">Condition Logic</span>
          </div>
          <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
            <p className="font-mono text-sm text-purple-900">{data.readableText}</p>
          </div>
        </div>

        {/* Fact */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Hash className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Fact</span>
          </div>
          <div className="bg-gray-50 rounded p-2">
            <code className="text-sm text-gray-900">{condition.fact}</code>
          </div>
        </div>

        {/* Operator */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2">Operator</div>
          <div className="bg-gray-50 rounded p-2">
            <code className="text-sm text-gray-900">{condition.operator}</code>
          </div>
        </div>

        {/* Value */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2">Expected Value</div>
          <div className="bg-gray-50 rounded p-2">
            <pre className="text-sm text-gray-900">{JSON.stringify(condition.value, null, 2)}</pre>
          </div>
        </div>

        {/* Path (if exists) */}
        {condition.path && (
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Path</div>
            <div className="bg-gray-50 rounded p-2">
              <code className="text-sm text-gray-900">{condition.path}</code>
            </div>
          </div>
        )}

        {/* Raw JSON */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Raw Condition JSON</span>
            </div>
          </div>
          <details className="group">
            <summary className="cursor-pointer text-sm text-purple-600 hover:text-purple-800">
              Show JSON structure
            </summary>
            <pre className="mt-2 p-3 bg-gray-900 text-gray-100 text-xs rounded-lg overflow-x-auto">
              {JSON.stringify(condition, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    );
  };

  const renderCountryDetails = (data: CountryNodeData) => {
    const getTypeConfig = (type: 'applied' | 'adequacy') => {
      if (type === 'adequacy') {
        return {
          color: 'text-green-700 bg-green-50 border-green-200',
          icon: <Shield className="w-4 h-4 text-green-600" />,
          label: 'Adequacy Country',
          description: 'This country has an adequacy decision, meaning it provides adequate protection for personal data transfers.'
        };
      } else {
        return {
          color: 'text-blue-700 bg-blue-50 border-blue-200',
          icon: <Globe className="w-4 h-4 text-blue-600" />,
          label: 'Applied Country',
          description: 'This country is subject to specific data protection rules and requirements.'
        };
      }
    };

    const typeConfig = getTypeConfig(data.type);

    return (
      <div className="space-y-6">
        {/* Country Header */}
        <div className="text-center">
          <div className="text-6xl mb-2">{getFlagEmoji(data.countryCode)}</div>
          <h3 className="text-xl font-semibold text-gray-900">{data.label}</h3>
          <p className="font-mono text-sm text-gray-500">{data.countryCode}</p>
        </div>

        {/* Country Type */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            {typeConfig.icon}
            <span className="text-sm font-medium text-gray-700">Classification</span>
          </div>
          <div className={`p-3 rounded-lg border ${typeConfig.color}`}>
            <div className="font-medium text-sm mb-1">{typeConfig.label}</div>
            <p className="text-xs opacity-90">{typeConfig.description}</p>
          </div>
        </div>

        {/* Rules Count */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Connected Rules</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-gray-900 mb-1">{data.rulesCount}</div>
            <div className="text-sm text-gray-600">
              rule{data.rulesCount !== 1 ? 's' : ''} {data.type === 'adequacy' ? 'with adequacy provision' : 'applied to this country'}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Flag className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Data Protection Status</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-sm text-gray-700">
              {data.type === 'adequacy' 
                ? 'This country has been granted adequacy status, allowing for free flow of personal data without additional safeguards.'
                : 'Additional safeguards may be required for data transfers to this country.'}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const getNodeTitle = () => {
    switch (node.type) {
      case 'rule':
        return 'Rule Details';
      case 'condition':
        return 'Condition Details';
      case 'country':
        return 'Country Details';
      default:
        return 'Node Details';
    }
  };

  const getNodeIcon = () => {
    switch (node.type) {
      case 'rule':
        return <Zap className="w-5 h-5 text-blue-600" />;
      case 'condition':
        return <Code className="w-5 h-5 text-purple-600" />;
      case 'country':
        return <Globe className="w-5 h-5 text-green-600" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl border-l border-gray-200 z-50 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getNodeIcon()}
            <h2 className="text-lg font-semibold text-gray-900">{getNodeTitle()}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {node.type === 'rule' && renderRuleDetails(node.data as RuleNodeData)}
        {node.type === 'condition' && renderConditionDetails(node.data as ConditionNodeData)}
        {node.type === 'country' && renderCountryDetails(node.data as CountryNodeData)}
      </div>
    </div>
  );
};

export default RuleDetailsPanel;