import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Code2, ArrowRight } from 'lucide-react';
import { ConditionNodeData } from '../types/rules';

interface ConditionNodeProps {
  data: ConditionNodeData;
  selected?: boolean;
}

const ConditionNode: React.FC<ConditionNodeProps> = ({ data, selected }) => {
  const { condition, readableText } = data;

  const getOperatorColor = (operator: string) => {
    switch (operator) {
      case 'equal':
        return 'text-blue-600 bg-blue-50';
      case 'notEqual':
        return 'text-red-600 bg-red-50';
      case 'greaterThan':
      case 'lessThan':
      case 'greaterThanInclusive':
      case 'lessThanInclusive':
        return 'text-orange-600 bg-orange-50';
      case 'in':
      case 'notIn':
        return 'text-green-600 bg-green-50';
      case 'contains':
      case 'notContains':
        return 'text-purple-600 bg-purple-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatValue = (value: any) => {
    if (Array.isArray(value)) {
      return `[${value.slice(0, 3).join(', ')}${value.length > 3 ? '...' : ''}]`;
    }
    if (typeof value === 'string' && value.length > 20) {
      return `"${value.substring(0, 20)}..."`;
    }
    return typeof value === 'string' ? `"${value}"` : String(value);
  };

  return (
    <div className={`
      relative bg-white rounded-lg border-2 transition-all duration-200 min-w-[280px] max-w-[320px]
      shadow-md hover:shadow-lg
      ${selected ? 'border-purple-400 shadow-xl scale-105' : 'border-purple-200 hover:border-purple-300'}
    `}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!w-2 !h-2 !bg-purple-500 !border-2 !border-white" 
      />
      
      {/* Header */}
      <div className="px-4 py-3 bg-purple-50 border-b border-purple-100">
        <div className="flex items-center space-x-2">
          <Code2 className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-semibold text-purple-900 uppercase tracking-wide">
            Condition
          </span>
        </div>
      </div>

      {/* Condition breakdown */}
      <div className="px-4 py-4 space-y-3">
        {/* Fact */}
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Fact</div>
          <div className="font-mono text-sm text-gray-900 bg-gray-50 px-2 py-1 rounded">
            {condition.fact}
          </div>
        </div>

        {/* Operator */}
        <div className="flex items-center justify-center">
          <ArrowRight className="w-4 h-4 text-gray-400" />
        </div>

        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Operator</div>
          <div className={`text-sm font-medium px-2 py-1 rounded text-center ${getOperatorColor(condition.operator)}`}>
            {condition.operator}
          </div>
        </div>

        {/* Value */}
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Value</div>
          <div className="font-mono text-sm text-gray-900 bg-gray-50 px-2 py-1 rounded break-words">
            {formatValue(condition.value)}
          </div>
        </div>

        {/* Readable format */}
        <div className="pt-2 mt-3 border-t border-gray-100">
          <div className="text-xs text-purple-600 font-medium text-center">
            {readableText}
          </div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!w-2 !h-2 !bg-purple-500 !border-2 !border-white" 
      />
    </div>
  );
};

export default ConditionNode;