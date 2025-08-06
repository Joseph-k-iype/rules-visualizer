import React, { useState } from 'react';
import {
  Settings,
  Eye,
  EyeOff,
  Layout,
  Zap,
  Code2,
  Globe,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Sliders,
  Network,
  TreePine,
  CircleDot,
  Grid,
  Target,
  Workflow
} from 'lucide-react';
import { ViewConfig, LayoutConfig, LayoutAlgorithm } from '../types/viewControls';

interface ViewControlsPanelProps {
  viewConfig: ViewConfig;
  layoutConfig: LayoutConfig;
  onViewConfigChange: (config: ViewConfig) => void;
  onLayoutConfigChange: (config: LayoutConfig) => void;
  onApplyLayout: () => void;
  isLayouting?: boolean;
}

const ViewControlsPanel: React.FC<ViewControlsPanelProps> = ({
  viewConfig,
  layoutConfig,
  onViewConfigChange,
  onLayoutConfigChange,
  onApplyLayout,
  isLayouting = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'view' | 'layout'>('view');

  const layoutAlgorithms: Array<{
    id: LayoutAlgorithm;
    name: string;
    icon: React.ReactNode;
    description: string;
  }> = [
    {
      id: 'hierarchical',
      name: 'Hierarchical',
      icon: <Workflow className="w-4 h-4" />,
      description: 'Top-down tree structure using Dagre'
    },
    {
      id: 'organic',
      name: 'Organic',
      icon: <Network className="w-4 h-4" />,
      description: 'Force-directed natural layout'
    },
    {
      id: 'tree',
      name: 'Tree',
      icon: <TreePine className="w-4 h-4" />,
      description: 'Clean tree arrangement'
    },
    {
      id: 'radial',
      name: 'Radial',
      icon: <Target className="w-4 h-4" />,
      description: 'Concentric circles from center'
    },
    {
      id: 'circular',
      name: 'Circular',
      icon: <CircleDot className="w-4 h-4" />,
      description: 'Nodes arranged in a circle'
    },
    {
      id: 'grid',
      name: 'Grid',
      icon: <Grid className="w-4 h-4" />,
      description: 'Simple grid arrangement'
    }
  ];

  const directionOptions = [
    { value: 'TB', label: 'Top → Bottom', icon: '↓' },
    { value: 'BT', label: 'Bottom → Top', icon: '↑' },
    { value: 'LR', label: 'Left → Right', icon: '→' },
    { value: 'RL', label: 'Right → Left', icon: '←' }
  ];

  const handleViewToggle = (key: keyof ViewConfig) => {
    onViewConfigChange({
      ...viewConfig,
      [key]: !viewConfig[key]
    });
  };

  const handleLayoutAlgorithmChange = (algorithm: LayoutAlgorithm) => {
    onLayoutConfigChange({
      ...layoutConfig,
      algorithm
    });
  };

  const handleDirectionChange = (direction: 'TB' | 'BT' | 'LR' | 'RL') => {
    onLayoutConfigChange({
      ...layoutConfig,
      direction
    });
  };

  const handleSpacingChange = (type: 'node' | 'rank', value: number) => {
    onLayoutConfigChange({
      ...layoutConfig,
      spacing: {
        ...layoutConfig.spacing,
        [type]: value
      }
    });
  };

  const supportsDirection = layoutConfig.algorithm === 'hierarchical' || layoutConfig.algorithm === 'tree';
  const currentAlgorithm = layoutAlgorithms.find(alg => alg.id === layoutConfig.algorithm);

  return (
    <div className="fixed top-20 left-6 bg-white rounded-xl shadow-xl border border-gray-200 z-50 min-w-80">
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 border-b border-gray-100 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <Settings className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-gray-900">View Controls</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onApplyLayout();
            }}
            disabled={isLayouting}
            className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm transition-colors"
          >
            {isLayouting ? (
              <>
                <RotateCcw className="w-3 h-3 animate-spin" />
                <span>Applying...</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" />
                <span>Apply</span>
              </>
            )}
          </button>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4">
          {/* Tabs */}
          <div className="flex mb-4 bg-gray-50 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('view')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'view' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>What to Show</span>
            </button>
            <button
              onClick={() => setActiveTab('layout')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'layout' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Layout className="w-4 h-4" />
              <span>How to Layout</span>
            </button>
          </div>

          {/* View Configuration Tab */}
          {activeTab === 'view' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Display Elements</h3>
              
              {/* Rules Toggle */}
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-gray-900">Rules</span>
                  <span className="text-xs text-gray-500">(always shown)</span>
                </div>
                <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                  <Eye className="w-4 h-4 text-white" />
                </div>
              </div>

              {/* Conditions Toggle */}
              <div 
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  viewConfig.showConditions 
                    ? 'bg-purple-50 border-2 border-purple-200' 
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => handleViewToggle('showConditions')}
              >
                <div className="flex items-center space-x-2">
                  <Code2 className={`w-4 h-4 ${viewConfig.showConditions ? 'text-purple-600' : 'text-gray-500'}`} />
                  <span className="font-medium text-gray-900">Conditions</span>
                  <span className="text-xs text-gray-500">rule logic</span>
                </div>
                <div className={`w-6 h-6 rounded flex items-center justify-center ${
                  viewConfig.showConditions ? 'bg-purple-600' : 'bg-gray-400'
                }`}>
                  {viewConfig.showConditions ? 
                    <Eye className="w-4 h-4 text-white" /> : 
                    <EyeOff className="w-4 h-4 text-white" />
                  }
                </div>
              </div>

              {/* Countries Toggle */}
              <div 
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  viewConfig.showCountries 
                    ? 'bg-green-50 border-2 border-green-200' 
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => handleViewToggle('showCountries')}
              >
                <div className="flex items-center space-x-2">
                  <Globe className={`w-4 h-4 ${viewConfig.showCountries ? 'text-green-600' : 'text-gray-500'}`} />
                  <span className="font-medium text-gray-900">Countries</span>
                  <span className="text-xs text-gray-500">jurisdictions</span>
                </div>
                <div className={`w-6 h-6 rounded flex items-center justify-center ${
                  viewConfig.showCountries ? 'bg-green-600' : 'bg-gray-400'
                }`}>
                  {viewConfig.showCountries ? 
                    <Eye className="w-4 h-4 text-white" /> : 
                    <EyeOff className="w-4 h-4 text-white" />
                  }
                </div>
              </div>

              {/* Quick Presets */}
              <div className="pt-4 border-t border-gray-100">
                <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Quick Presets</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onViewConfigChange({ showRules: true, showConditions: false, showCountries: false })}
                    className="p-2 text-xs bg-gray-50 hover:bg-gray-100 rounded text-left transition-colors"
                  >
                    Rules Only
                  </button>
                  <button
                    onClick={() => onViewConfigChange({ showRules: true, showConditions: true, showCountries: true })}
                    className="p-2 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-left transition-colors"
                  >
                    Show All
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Layout Configuration Tab */}
          {activeTab === 'layout' && (
            <div className="space-y-4">
              {/* Algorithm Selection */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Layout Algorithm</h3>
                <div className="grid grid-cols-2 gap-2">
                  {layoutAlgorithms.map((algorithm) => (
                    <button
                      key={algorithm.id}
                      onClick={() => handleLayoutAlgorithmChange(algorithm.id)}
                      className={`p-3 rounded-lg text-left transition-colors ${
                        layoutConfig.algorithm === algorithm.id
                          ? 'bg-blue-50 border-2 border-blue-200 text-blue-900'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }`}
                      title={algorithm.description}
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        {algorithm.icon}
                        <span className="font-medium text-sm">{algorithm.name}</span>
                      </div>
                      <p className="text-xs text-gray-600">{algorithm.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Direction (for hierarchical/tree layouts) */}
              {supportsDirection && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Direction</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {directionOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleDirectionChange(option.value as any)}
                        className={`p-2 rounded-lg text-left transition-colors ${
                          layoutConfig.direction === option.value
                            ? 'bg-blue-50 border border-blue-200 text-blue-900'
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{option.label}</span>
                          <span className="text-lg">{option.icon}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Spacing Controls */}
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Sliders className="w-4 h-4 text-gray-600" />
                  <h3 className="text-sm font-semibold text-gray-700">Spacing</h3>
                </div>
                
                <div className="space-y-3">
                  {/* Node Spacing */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm text-gray-600">Node Spacing</label>
                      <span className="text-sm font-medium text-gray-900">{layoutConfig.spacing.node}px</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="200"
                      step="10"
                      value={layoutConfig.spacing.node}
                      onChange={(e) => handleSpacingChange('node', parseInt(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>

                  {/* Rank Spacing */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm text-gray-600">Level Spacing</label>
                      <span className="text-sm font-medium text-gray-900">{layoutConfig.spacing.rank}px</span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="300"
                      step="10"
                      value={layoutConfig.spacing.rank}
                      onChange={(e) => handleSpacingChange('rank', parseInt(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Current Algorithm Info */}
              {currentAlgorithm && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    {currentAlgorithm.icon}
                    <span className="font-medium text-blue-900">{currentAlgorithm.name} Layout</span>
                  </div>
                  <p className="text-sm text-blue-700">{currentAlgorithm.description}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ViewControlsPanel;