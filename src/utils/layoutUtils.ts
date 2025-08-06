import dagre from '@dagrejs/dagre';
import { Node, Edge, Position } from '@xyflow/react';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

export interface LayoutOptions {
  direction: 'TB' | 'BT' | 'LR' | 'RL';
  nodeWidth: number;
  nodeHeight: number;
  ranksep: number;
  nodesep: number;
}

export const getLayoutedElements = (
  nodes: Node[],
  edges: Edge[],
  options: LayoutOptions = {
    direction: 'TB',
    nodeWidth: 320,
    nodeHeight: 180,
    ranksep: 80,
    nodesep: 60
  }
) => {
  const { direction, nodeWidth, nodeHeight, ranksep, nodesep } = options;
  const isHorizontal = direction === 'LR' || direction === 'RL';

  dagreGraph.setGraph({ 
    rankdir: direction,
    ranksep,
    nodesep,
    marginx: 80,
    marginy: 80
  });

  // Set node dimensions based on type
  nodes.forEach((node) => {
    let width = nodeWidth;
    let height = nodeHeight;
    
    // Adjust size based on node type
    switch (node.type) {
      case 'rule':
        width = 320;
        height = 200;
        break;
      case 'condition':
        width = 280;
        height = 160;
        break;
      case 'country':
        width = 240;
        height = 140;
        break;
      default:
        width = nodeWidth;
        height = nodeHeight;
    }
    
    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    let width = nodeWidth;
    let height = nodeHeight;
    
    // Get the same dimensions used above
    switch (node.type) {
      case 'rule':
        width = 320;
        height = 200;
        break;
      case 'condition':
        width = 280;
        height = 160;
        break;
      case 'country':
        width = 240;
        height = 140;
        break;
    }

    return {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: nodeWithPosition.x - width / 2,
        y: nodeWithPosition.y - height / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

export const calculateOptimalLayout = (nodeCount: number): LayoutOptions => {
  // Adjust layout based on number of nodes and complexity
  if (nodeCount <= 10) {
    return {
      direction: 'TB',
      nodeWidth: 320,
      nodeHeight: 200,
      ranksep: 100,
      nodesep: 80
    };
  } else if (nodeCount <= 25) {
    return {
      direction: 'TB',
      nodeWidth: 300,
      nodeHeight: 180,
      ranksep: 80,
      nodesep: 60
    };
  } else if (nodeCount <= 50) {
    return {
      direction: 'LR',
      nodeWidth: 280,
      nodeHeight: 160,
      ranksep: 60,
      nodesep: 50
    };
  } else {
    return {
      direction: 'LR',
      nodeWidth: 260,
      nodeHeight: 140,
      ranksep: 50,
      nodesep: 40
    };
  }
};

export const fitViewOptions = {
  padding: 80,
  duration: 800,
  maxZoom: 1.0
};