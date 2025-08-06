import React, { useState } from 'react';
import { 
  BarChart3, 
  RefreshCw, 
  FileJson, 
  Globe,
  ChevronDown,
  ChevronUp,
  Zap,
  Code2,
  Network,
  Info
} from 'lucide-react';
import { RuleAnalytics } from '../types/rules';
import { ViewConfig } from '../types/viewControls';

interface HeaderProps {
  analytics: RuleAnalytics | null;
  loading: boolean;
  onRefresh: () => void;
  viewConfig?: ViewConfig;
}

const Header: React.FC<HeaderProps> = ({ 
  analytics, 
  loading, 
  onRefresh,
  viewConfig
}) => {
  const [showAnalytics, setShowAnalytics] = useState(false);

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Title and basic info */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <FileJson className="w-6 h-6 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Rules Visualizer</h1>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                Advanced
              </span>
            </div>
            
            {analytics && (
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span>{analytics.totalRules} rules</span>
                </div>
                {viewConfig?.showConditions && (
                  <div className="flex items-center space-x-1">
                    <Code2 className="w-4 h-4 text-purple-600" />
                    <span>{analytics.totalConditions} conditions</span>
                  </div>
                )}
                {viewConfig?.showCountries && (
                  <div className="flex items-center space-x-1">
                    <Globe className="w-4 h-4 text-green-600" />
                    <span>{analytics.totalCountries} countries</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right side - Controls */}
          <div className="flex items-center space-x-3">
            {/* Info about controls */}
            <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-blue-50 rounded-lg">
              <Info className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-800">
                Use the controls panel to customize your view
              </span>
            </div>

            {/* Analytics Toggle */}
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
              {showAnalytics ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Analytics Panel */}
        {showAnalytics && analytics && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* Overview */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                  <Network className="w-4 h-4" />
                  <span>Overview</span>
                </h3>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Rules</span>
                    <span className="font-medium text-blue-600">{analytics.totalRules}</span>
                  </div>
                  {viewConfig?.showConditions && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Conditions</span>
                      <span className="font-medium text-purple-600">{analytics.totalConditions}</span>
                    </div>
                  )}
                  {viewConfig?.showCountries && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Countries</span>
                      <span className="font-medium text-green-600">{analytics.totalCountries}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Event Types */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Event Types</h3>
                <div className="space-y-1">
                  {Object.entries(analytics.eventTypes).map(([type, count]) => (
                    <div key={type} className="flex justify-between text-sm">
                      <span className="text-gray-600 capitalize">{type}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Priority Distribution */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Priority Levels</h3>
                <div className="space-y-1">
                  {Object.entries(analytics.priorityDistribution).map(([range, count]) => (
                    <div key={range} className="flex justify-between text-sm">
                      <span className="text-gray-600">{range}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Condition Types */}
              {viewConfig?.showConditions && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Top Conditions</h3>
                  <div className="space-y-1">
                    {Object.entries(analytics.conditionTypes)
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 5)
                      .map(([fact, count]) => (
                        <div key={fact} className="flex justify-between text-sm">
                          <span className="text-gray-600 truncate" title={fact}>{fact}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Top Countries */}
              {viewConfig?.showCountries && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Top Countries</h3>
                  <div className="space-y-1">
                    {Object.entries(analytics.countryDistribution)
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 5)
                      .map(([country, count]) => (
                        <div key={country} className="flex justify-between text-sm">
                          <span className="text-gray-600">{country}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Current View Info */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center space-x-4">
                  <span>Current View:</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span>Rules</span>
                  </div>
                  {viewConfig?.showConditions && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-purple-500 rounded"></div>
                      <span>+ Conditions</span>
                    </div>
                  )}
                  {viewConfig?.showCountries && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded"></div>
                      <span>+ Countries</span>
                    </div>
                  )}
                </div>
                
                <div className="text-blue-600">
                  Use View Controls to customize what's shown
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;