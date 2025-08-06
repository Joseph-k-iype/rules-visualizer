export interface RuleConditionOperator {
  fact: string;
  operator: string;
  value: any;
  path?: string;
}

export interface RuleConditionGroup {
  all?: RuleCondition[];
  any?: RuleCondition[];
  not?: RuleCondition;
}

export type RuleCondition = RuleConditionOperator | RuleConditionGroup;

export interface RuleEvent {
  type: string;
  params?: Record<string, any>;
}

export interface JsonRule {
  rule_id?: string;
  rule_text?: string;
  applies_to_countries?: string[];
  adequacy_countries?: string[];
  conditions: {
    all?: RuleCondition[];
    any?: RuleCondition[];
  };
  event: RuleEvent;
  priority?: number;
}

export interface BaseNodeData extends Record<string, unknown> {
  id: string;
  label: string;
}

export interface RuleNodeData extends BaseNodeData {
  rule: JsonRule;
  priority: number;
  eventType: string;
  conditionsCount: number;
}

export interface ConditionNodeData extends BaseNodeData {
  condition: RuleConditionOperator;
  readableText: string;
}

export interface CountryNodeData extends BaseNodeData {
  countryCode: string;
  type: 'applied' | 'adequacy';
  rulesCount: number;
}

export type NodeData = RuleNodeData | ConditionNodeData | CountryNodeData;

export interface CustomNode {
  id: string;
  type: 'rule' | 'condition' | 'country';
  position: { x: number; y: number };
  data: NodeData;
  dragging?: boolean;
  selected?: boolean;
}

export interface CustomEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
  style?: Record<string, any>;
  label?: string;
}

export interface RuleGraph {
  nodes: CustomNode[];
  edges: CustomEdge[];
}

export interface ConditionDisplay {
  fact: string;
  operator: string;
  value: any;
  readable: string;
}

export interface RuleAnalytics {
  totalRules: number;
  conditionTypes: Record<string, number>;
  eventTypes: Record<string, number>;
  priorityDistribution: Record<string, number>;
  countryDistribution: Record<string, number>;
  totalConditions: number;
  totalCountries: number;
}