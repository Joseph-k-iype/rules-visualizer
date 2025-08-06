export interface ViewConfig {
    showRules: boolean;
    showConditions: boolean;
    showCountries: boolean;
  }
  
  export type LayoutAlgorithm = 
    | 'hierarchical'    // Dagre - hierarchical tree structure
    | 'organic'         // D3-Force - force-directed organic layout
    | 'tree'            // D3-Hierarchy - clean tree layout
    | 'radial'          // D3-Hierarchy radial tree
    | 'circular'        // Circular arrangement
    | 'grid';           // Simple grid layout
  
  export interface LayoutConfig {
    algorithm: LayoutAlgorithm;
    direction: 'TB' | 'BT' | 'LR' | 'RL'; // Only applies to hierarchical/tree
    spacing: {
      node: number;     // Space between nodes
      rank: number;     // Space between levels/ranks
    };
    animation: boolean; // Animate layout transitions
  }
  
  export interface ViewControlsState {
    viewConfig: ViewConfig;
    layoutConfig: LayoutConfig;
  }