import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { CheckCircle2, AlertCircle, Zap, Shield, Hash } from 'lucide-react';
import { RuleNodeData } from '../types/rules';

interface RuleNodeProps {
  data: RuleNodeData;
  selected?: boolean;
}

const RuleNode: React.FC<RuleNodeProps> = ({ data, selected }) => {
  const { rule, priority, eventType, conditionsCount } = data;

  const getPriorityColor = (priority: number) => {
    if (priority >= 80) return 'text-red-600 bg-red-50 border-red-200';
    if (priority >= 60) return 'text-orange-600 bg-orange-50 border-orange-200';
    if (priority >= 40) return 'text-blue-600 bg-blue-50 border-blue-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType.toLowerCase()) {
      case 'require':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'forbid':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'permit':
        return <Shield className="w-5 h-5 text-blue-600" />;
      default:
        return <Zap className="w-5 h-5 text-purple-600" />;
    }
  };

  const getEventTypeColor = (eventType: string) => {
    switch (eventType.toLowerCase()) {
      case 'require':
        return 'border-green-200 bg-green-50';
      case 'forbid':
        return 'border-red-200 bg-red-50';
      case 'permit':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-purple-200 bg-purple-50';
    }
  };

  return (
    <div className={`
      relative bg-white rounded-xl shadow-lg border-2 transition-all duration-200 min-w-[320px] max-w-[380px]
      ${selected ? 'border-blue-500 shadow-2xl scale-105' : 'border-gray-200 hover:border-gray-300 hover:shadow-xl'}
    `}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-white" 
      />
      
      {/* Header with event type and priority */}
      <div className={`px-5 py-4 border-b border-gray-100 ${getEventTypeColor(eventType)}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            {getEventTypeIcon(eventType)}
            <span className="font-bold text-gray-900 text-lg uppercase tracking-wide">
              {eventType}
            </span>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-bold border ${getPriorityColor(priority)}`}>
            P{priority}
          </div>
        </div>
        
        {/* Rule ID */}
        <div className="flex items-center space-x-2 text-xs text-gray-600">
          <Hash className="w-3 h-3" />
          <span className="font-mono">{rule.rule_id || 'No ID'}</span>
        </div>
      </div>

      {/* Rule description */}
      <div className="px-5 py-4">
        <p className="text-sm text-gray-800 leading-relaxed line-clamp-3 font-medium">
          {data.label}
        </p>
      </div>

      {/* Footer stats */}
      <div className="px-5 py-3 bg-gray-50 rounded-b-xl">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1 text-purple-600">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="font-medium">{conditionsCount} conditions</span>
            </div>
            <div className="flex items-center space-x-1 text-blue-600">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="font-medium">
                {(rule.applies_to_countries?.length || 0) + (rule.adequacy_countries?.length || 0)} countries
              </span>
            </div>
          </div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-white" 
      />
    </div>
  );
};

export default RuleNode;