import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Globe, Flag, Shield, Hash } from 'lucide-react';
import { CountryNodeData } from '../types/rules';
import { getFlagEmoji } from '../utils/countryUtils';

interface CountryNodeProps {
  data: CountryNodeData;
  selected?: boolean;
}

const CountryNode: React.FC<CountryNodeProps> = ({ data, selected }) => {
  const { countryCode, type, rulesCount } = data;

  const getTypeConfig = (type: 'applied' | 'adequacy') => {
    if (type === 'adequacy') {
      return {
        icon: <Shield className="w-5 h-5 text-green-600" />,
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        textColor: 'text-green-900',
        badgeColor: 'bg-green-100 text-green-800',
        label: 'Adequacy',
        description: 'Country with adequacy decision'
      };
    } else {
      return {
        icon: <Globe className="w-5 h-5 text-blue-600" />,
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        textColor: 'text-blue-900',
        badgeColor: 'bg-blue-100 text-blue-800',
        label: 'Applied',
        description: 'Country where rules apply'
      };
    }
  };

  const typeConfig = getTypeConfig(type);

  return (
    <div className={`
      relative bg-white rounded-lg border-2 transition-all duration-200 min-w-[240px] max-w-[280px]
      shadow-md hover:shadow-lg
      ${selected ? 
        `${typeConfig.borderColor.replace('200', '400')} shadow-xl scale-105` : 
        `${typeConfig.borderColor} hover:${typeConfig.borderColor.replace('200', '300')}`
      }
    `}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className={`!w-2 !h-2 !border-2 !border-white ${
          type === 'adequacy' ? '!bg-green-500' : '!bg-blue-500'
        }`}
      />
      
      {/* Header */}
      <div className={`px-4 py-3 ${typeConfig.bgColor} border-b ${typeConfig.borderColor}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            {typeConfig.icon}
            <span className={`text-sm font-semibold ${typeConfig.textColor} uppercase tracking-wide`}>
              {typeConfig.label}
            </span>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-bold ${typeConfig.badgeColor}`}>
            {rulesCount} rules
          </div>
        </div>
        
        <div className="text-xs text-gray-600">
          {typeConfig.description}
        </div>
      </div>

      {/* Country info */}
      <div className="px-4 py-4">
        <div className="flex items-center space-x-3 mb-3">
          <div className="text-3xl">
            {getFlagEmoji(countryCode)}
          </div>
          <div className="flex-1">
            <div className="font-semibold text-gray-900 text-lg">
              {data.label}
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-500">
              <Hash className="w-3 h-3" />
              <span className="font-mono">{countryCode}</span>
            </div>
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center justify-center pt-2">
          <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium ${typeConfig.badgeColor}`}>
            <Flag className="w-3 h-3" />
            <span>
              Connected to {rulesCount} rule{rulesCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className={`!w-2 !h-2 !border-2 !border-white ${
          type === 'adequacy' ? '!bg-green-500' : '!bg-blue-500'
        }`}
      />
    </div>
  );
};

export default CountryNode;