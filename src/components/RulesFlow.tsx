import React, { useCallback, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  NodeTypes,
  SelectionMode,
  Panel,
  Node,
  Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import RuleNode from './RuleNode';
import ConditionNode from './ConditionNode';
import CountryNode from './CountryNode';
import RuleDetailsPanel from './RuleDetailsPanel';
import ViewControlsPanel from './ViewControlsPanel';
import LoadingSpinner from './LoadingSpinner';
import { useRulesData } from '../hooks/useRulesData';
import { CustomNode, NodeData, RuleNodeData } from '../types/rules';
import { ViewConfig, LayoutConfig, ViewControlsState } from '../types/viewControls';
import { parseRulesWithView, generateViewAnalytics } from '../utils/adaptiveRulesParser';
import { applyLayout, getDefaultLayoutConfig } from '../utils/advancedLayoutUtils';
import { AlertCircle, Info, Zap, Code2, Globe, Network } from 'lucide-react';

const nodeTypes: NodeTypes = {
  rule: RuleNode as React.ComponentType<any>,
  condition: ConditionNode as React.ComponentType<any>,
  country: CountryNode as React.ComponentType<any>,
};

interface RulesFlowProps {
  layoutDirection: 'TB' | 'LR' | 'BT' | 'RL';
}

const RulesFlow: React.FC<RulesFlowProps> = ({ layoutDirection }) => {
  const { rules, loading, error, refetch } = useRulesData();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<CustomNode | null>(null);
  const [isLayouting, setIsLayouting] = useState(false);


  // View and layout state
  const [viewConfig, setViewConfig] = useState<ViewConfig>({
    showRules: true,
    showConditions: false,
    showCountries: false
  });

  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig>(
    getDefaultLayoutConfig('hierarchical')
  );

  // Update layout direction from props
  useEffect(() => {
    setLayoutConfig(prev => ({
      ...prev,
      direction: layoutDirection
    }));
  }, [layoutDirection]);

  // Generate graph when rules or view config changes
  useEffect(() => {
    if (rules.length > 0) {
      console.log('Generating graph with config:', { viewConfig, layoutConfig });
      const ruleGraph = parseRulesWithView(rules, viewConfig);
      
      if (ruleGraph.nodes.length > 0) {
        applyLayoutToGraph(ruleGraph.nodes, ruleGraph.edges);
      }
    }
  }, [rules, viewConfig]);

  // Apply layout to nodes and edges
  const applyLayoutToGraph = useCallback(async (graphNodes: CustomNode[], graphEdges: any[]) => {
    setIsLayouting(true);
    
    try {
      // Convert to React Flow format
      const reactFlowNodes: Node[] = graphNodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
        dragging: node.dragging,
        selected: node.selected,
      }));

      // Apply the selected layout algorithm
      const layoutResult = applyLayout(reactFlowNodes, graphEdges, layoutConfig);
      
      setNodes(layoutResult.nodes as any);
      setEdges(layoutResult.edges as any);

      // Fit view after layout
      setTimeout(() => {
        // This would trigger fitView if we had access to it
        console.log('Layout applied successfully');
      }, 100);
    } catch (error) {
      console.error('Error applying layout:', error);
    } finally {
      setIsLayouting(false);
    }
  }, [layoutConfig, setNodes, setEdges]);

  // Handle manual layout application
  const handleApplyLayout = useCallback(() => {
    if (nodes.length > 0) {
      const customNodes: CustomNode[] = nodes.map((node: Node) => ({
        id: node.id,
        type: node.type as 'rule' | 'condition' | 'country',
        position: node.position,
        data: node.data as NodeData,
        dragging: node.dragging,
        selected: node.selected,
      }));
      
      applyLayoutToGraph(customNodes, edges);
    }
  }, [nodes, edges, applyLayoutToGraph]);

  // Handle view configuration changes
  const handleViewConfigChange = useCallback((config: ViewConfig) => {
    console.log('View config changed:', config);
    setViewConfig(config);
  }, []);

  // Handle layout configuration changes  
  const handleLayoutConfigChange = useCallback((config: LayoutConfig) => {
    console.log('Layout config changed:', config);
    setLayoutConfig(config);
  }, []);

  // Handle node selection
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    const customNode: CustomNode = {
      id: node.id,
      type: node.type as 'rule' | 'condition' | 'country',
      position: node.position,
      data: node.data as NodeData,
      dragging: node.dragging,
      selected: node.selected,
    };
    setSelectedNode(customNode);
  }, []);

  // Handle closing details panel
  const handleCloseDetails = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Handle background click to deselect
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Get node color for minimap
  const getNodeColor = (node: Node) => {
    switch (node.type) {
      case 'rule': {
        const ruleData = node.data as RuleNodeData;
        const priority = ruleData.priority || 50;
        if (priority >= 80) return '#dc2626';
        if (priority >= 60) return '#ea580c';
        if (priority >= 40) return '#2563eb';
        return '#6b7280';
      }
      case 'condition':
        return '#8b5cf6';
      case 'country': {
        const countryData = node.data as any;
        return countryData.type === 'adequacy' ? '#22c55e' : '#3b82f6';
      }
      default:
        return '#6b7280';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading and parsing rules..." fullScreen />;
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to Load Rules</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
          
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg text-left">
            <div className="flex items-start space-x-2">
              <Info className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <strong>Make sure:</strong>
                <ul className="mt-1 space-y-1 list-disc list-inside">
                  <li>The file <code>json_rules_engine_format.json</code> exists in the <code>public</code> folder</li>
                  <li>The JSON format is valid and follows json-rules-engine structure</li>
                  <li>Each rule has <code>conditions</code> and <code>event</code> properties</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (rules.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Zap className="w-8 h-8 text-gray-400" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Rules Found</h2>
          <p className="text-gray-600">No valid rules were found in the uploaded file.</p>
        </div>
      </div>
    );
  }

  // Calculate current stats
  const ruleNodes = nodes.filter((n: Node) => n.type === 'rule');
  const conditionNodes = nodes.filter((n: Node) => n.type === 'condition');
  const countryNodes = nodes.filter((n: Node) => n.type === 'country');

  return (
    <div className="h-full relative">
      {/* View Controls Panel */}
      <ViewControlsPanel
        viewConfig={viewConfig}
        layoutConfig={layoutConfig}
        onViewConfigChange={handleViewConfigChange}
        onLayoutConfigChange={handleLayoutConfigChange}
        onApplyLayout={handleApplyLayout}
        isLayouting={isLayouting}
      />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        selectionMode={SelectionMode.Partial}
        panOnScroll
        selectionKeyCode="Shift"
        multiSelectionKeyCode="Shift"
        fitView
        fitViewOptions={{
          padding: 80,
          maxZoom: 1.0,
        }}
        className="bg-gray-50"
      >
        <Background color="#e5e7eb" gap={24} />
        <Controls 
          position="bottom-left"
          showInteractive={false}
        />
        <MiniMap 
          position="bottom-right"
          pannable
          zoomable
          nodeColor={getNodeColor}
          className="!bg-white !border-gray-200"
        />
        
        {/* Legend Panel */}
        <Panel position="top-left" className="bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-xs ml-96">
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
              <Network className="w-4 h-4" />
              <span>Current View</span>
            </h3>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-blue-100 border-2 border-blue-200 rounded"></div>
                  <span className="text-gray-700">Rules</span>
                </div>
                <span className="font-medium text-blue-600">{ruleNodes.length}</span>
              </div>
              
              {viewConfig.showConditions && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-purple-100 border-2 border-purple-200 rounded"></div>
                    <span className="text-gray-700">Conditions</span>
                  </div>
                  <span className="font-medium text-purple-600">{conditionNodes.length}</span>
                </div>
              )}
              
              {viewConfig.showCountries && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-green-100 border-2 border-green-200 rounded"></div>
                    <span className="text-gray-700">Countries</span>
                  </div>
                  <span className="font-medium text-green-600">{countryNodes.length}</span>
                </div>
              )}
            </div>
            
            <div className="pt-2 border-t border-gray-100 text-xs text-gray-600">
              Layout: <span className="font-medium capitalize">{layoutConfig.algorithm}</span>
            </div>
          </div>
        </Panel>

        {/* Stats Panel */}
        <Panel position="top-right" className="bg-white rounded-lg shadow-lg border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900 mb-1">{nodes.length}</div>
            <div className="text-sm text-gray-600 mb-2">Total Nodes</div>
            <div className="text-xs text-gray-500">
              {edges.length} connections
            </div>
          </div>
        </Panel>
      </ReactFlow>

      {/* Details Panel */}
      {selectedNode && (
        <RuleDetailsPanel 
          node={selectedNode} 
          onClose={handleCloseDetails} 
        />
      )}
    </div>
  );
};

export default RulesFlow;