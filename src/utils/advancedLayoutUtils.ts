import dagre from '@dagrejs/dagre';
import { Node, Edge, Position } from '@xyflow/react';
import { LayoutAlgorithm, LayoutConfig } from '../types/viewControls';

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

/**
 * Main layout function that delegates to specific algorithms
 */
export const applyLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  switch (config.algorithm) {
    case 'hierarchical':
      return hierarchicalLayout(nodes, edges, config);
    case 'organic':
      return organicLayout(nodes, edges, config);
    case 'tree':
      return treeLayout(nodes, edges, config);
    case 'radial':
      return radialLayout(nodes, edges, config);
    case 'circular':
      return circularLayout(nodes, edges, config);
    case 'grid':
      return gridLayout(nodes, edges, config);
    default:
      return hierarchicalLayout(nodes, edges, config);
  }
};

/**
 * Hierarchical layout using Dagre
 */
const hierarchicalLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  const isHorizontal = config.direction === 'LR' || config.direction === 'RL';

  // Clear and setup dagre graph
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: config.direction,
    ranksep: config.spacing.rank,
    nodesep: config.spacing.node,
    marginx: 50,
    marginy: 50
  });

  // Add nodes with appropriate dimensions
  nodes.forEach((node) => {
    const { width, height } = getNodeDimensions(node);
    graph.setNode(node.id, { width, height });
  });

  // Add edges
  edges.forEach((edge) => {
    graph.setEdge(edge.source, edge.target);
  });

  dagre.layout(graph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = graph.node(node.id);
    const { width, height } = getNodeDimensions(node);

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

/**
 * Organic layout using force simulation
 */
const organicLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  const width = 1200;
  const height = 800;
  const centerX = width / 2;
  const centerY = height / 2;

  // Create a simple force-directed layout
  const nodeSpacing = config.spacing.node;
  const simulation = {
    nodes: nodes.map(node => ({
      id: node.id,
      x: Math.random() * width,
      y: Math.random() * height,
      type: node.type
    })),
    edges: edges
  };

  // Simple force simulation (simplified version)
  for (let i = 0; i < 100; i++) {
    // Repulsion between nodes
    for (let j = 0; j < simulation.nodes.length; j++) {
      for (let k = j + 1; k < simulation.nodes.length; k++) {
        const nodeA = simulation.nodes[j];
        const nodeB = simulation.nodes[k];
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < nodeSpacing && distance > 0) {
          const force = nodeSpacing / distance;
          const fx = (dx / distance) * force * 0.1;
          const fy = (dy / distance) * force * 0.1;
          
          nodeA.x -= fx;
          nodeA.y -= fy;
          nodeB.x += fx;
          nodeB.y += fy;
        }
      }
    }

    // Attraction along edges
    edges.forEach(edge => {
      const source = simulation.nodes.find(n => n.id === edge.source);
      const target = simulation.nodes.find(n => n.id === edge.target);
      
      if (source && target) {
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const desiredDistance = nodeSpacing * 2;
        
        if (distance > desiredDistance) {
          const force = (distance - desiredDistance) * 0.01;
          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;
          
          source.x += fx;
          source.y += fy;
          target.x -= fx;
          target.y -= fy;
        }
      }
    });

    // Center gravity
    simulation.nodes.forEach(node => {
      const dx = centerX - node.x;
      const dy = centerY - node.y;
      node.x += dx * 0.001;
      node.y += dy * 0.001;
    });
  }

  const layoutedNodes = nodes.map((node) => {
    const simNode = simulation.nodes.find(n => n.id === node.id);
    return {
      ...node,
      position: {
        x: simNode?.x || Math.random() * width,
        y: simNode?.y || Math.random() * height,
      },
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  return { nodes: layoutedNodes, edges };
};

/**
 * Tree layout for hierarchical data
 */
const treeLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  // Simple tree layout - find root nodes and arrange in levels
  const rootNodes = nodes.filter(node => 
    !edges.some(edge => edge.target === node.id)
  );

  const levels: Node[][] = [];
  const visited = new Set<string>();
  const spacing = config.spacing;

  // Breadth-first traversal to create levels
  const queue: { node: Node; level: number }[] = rootNodes.map(node => ({ node, level: 0 }));

  while (queue.length > 0) {
    const { node, level } = queue.shift()!;
    
    if (visited.has(node.id)) continue;
    visited.add(node.id);

    if (!levels[level]) levels[level] = [];
    levels[level].push(node);

    // Add children to next level
    edges.forEach(edge => {
      if (edge.source === node.id) {
        const childNode = nodes.find(n => n.id === edge.target);
        if (childNode && !visited.has(childNode.id)) {
          queue.push({ node: childNode, level: level + 1 });
        }
      }
    });
  }

  const layoutedNodes = nodes.map((node) => {
    let position = { x: 0, y: 0 };
    
    // Find node's position in levels
    for (let levelIndex = 0; levelIndex < levels.length; levelIndex++) {
      const levelNodes = levels[levelIndex];
      const nodeIndex = levelNodes.findIndex(n => n.id === node.id);
      
      if (nodeIndex !== -1) {
        const levelWidth = levelNodes.length * (spacing.node + 200);
        const startX = -levelWidth / 2;
        
        position = {
          x: startX + nodeIndex * (spacing.node + 200) + 600,
          y: levelIndex * (spacing.rank + 100) + 100
        };
        break;
      }
    }

    return {
      ...node,
      position,
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  return { nodes: layoutedNodes, edges };
};

/**
 * Radial layout - arrange nodes in concentric circles
 */
const radialLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  const centerX = 600;
  const centerY = 400;
  const baseRadius = 150;
  const radiusStep = 120;

  // Find root nodes
  const rootNodes = nodes.filter(node => 
    !edges.some(edge => edge.target === node.id)
  );

  const levels: Node[][] = [];
  const visited = new Set<string>();

  // Create levels using BFS
  const queue: { node: Node; level: number }[] = rootNodes.map(node => ({ node, level: 0 }));

  while (queue.length > 0) {
    const { node, level } = queue.shift()!;
    
    if (visited.has(node.id)) continue;
    visited.add(node.id);

    if (!levels[level]) levels[level] = [];
    levels[level].push(node);

    edges.forEach(edge => {
      if (edge.source === node.id) {
        const childNode = nodes.find(n => n.id === edge.target);
        if (childNode && !visited.has(childNode.id)) {
          queue.push({ node: childNode, level: level + 1 });
        }
      }
    });
  }

  const layoutedNodes = nodes.map((node) => {
    let position = { x: centerX, y: centerY };
    
    for (let levelIndex = 0; levelIndex < levels.length; levelIndex++) {
      const levelNodes = levels[levelIndex];
      const nodeIndex = levelNodes.findIndex(n => n.id === node.id);
      
      if (nodeIndex !== -1) {
        if (levelIndex === 0) {
          // Root node at center
          position = { x: centerX, y: centerY };
        } else {
          // Arrange in circle
          const radius = baseRadius + (levelIndex - 1) * radiusStep;
          const angle = (nodeIndex / levelNodes.length) * 2 * Math.PI;
          position = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
          };
        }
        break;
      }
    }

    return {
      ...node,
      position,
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  return { nodes: layoutedNodes, edges };
};

/**
 * Circular layout - arrange all nodes in a circle
 */
const circularLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  const centerX = 600;
  const centerY = 400;
  const radius = Math.max(200, nodes.length * 15);

  const layoutedNodes = nodes.map((node, index) => {
    const angle = (index / nodes.length) * 2 * Math.PI;
    return {
      ...node,
      position: {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      },
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  return { nodes: layoutedNodes, edges };
};

/**
 * Grid layout - simple grid arrangement
 */
const gridLayout = (
  nodes: Node[],
  edges: Edge[],
  config: LayoutConfig
): LayoutResult => {
  const cols = Math.ceil(Math.sqrt(nodes.length));
  const spacing = config.spacing.node + 50;

  const layoutedNodes = nodes.map((node, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    
    return {
      ...node,
      position: {
        x: col * spacing + 100,
        y: row * spacing + 100
      },
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  return { nodes: layoutedNodes, edges };
};

/**
 * Get appropriate dimensions for different node types
 */
const getNodeDimensions = (node: Node): { width: number; height: number } => {
  switch (node.type) {
    case 'rule':
      return { width: 320, height: 200 };
    case 'condition':
      return { width: 280, height: 160 };
    case 'country':
      return { width: 240, height: 140 };
    default:
      return { width: 200, height: 100 };
  }
};

/**
 * Default layout configurations for different algorithms
 */
export const getDefaultLayoutConfig = (algorithm: LayoutAlgorithm): LayoutConfig => {
  const baseConfig = {
    algorithm,
    direction: 'TB' as const,
    animation: true,
  };

  switch (algorithm) {
    case 'hierarchical':
      return {
        ...baseConfig,
        spacing: { node: 60, rank: 80 }
      };
    case 'organic':
      return {
        ...baseConfig,
        spacing: { node: 120, rank: 80 }
      };
    case 'tree':
      return {
        ...baseConfig,
        spacing: { node: 100, rank: 120 }
      };
    case 'radial':
      return {
        ...baseConfig,
        spacing: { node: 80, rank: 120 }
      };
    case 'circular':
      return {
        ...baseConfig,
        spacing: { node: 80, rank: 80 }
      };
    case 'grid':
      return {
        ...baseConfig,
        spacing: { node: 150, rank: 80 }
      };
    default:
      return {
        ...baseConfig,
        spacing: { node: 60, rank: 80 }
      };
  }
};