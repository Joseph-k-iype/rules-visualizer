import { 
    JsonRule, 
    RuleGraph, 
    ConditionDisplay, 
    RuleAnalytics, 
    RuleCondition,
    RuleConditionOperator,
    CustomNode,
    CustomEdge,
    RuleNodeData,
    ConditionNodeData,
    CountryNodeData
  } from '../types/rules';
  import { ViewConfig } from '../types/viewControls';
  import { getCountryName, extractAllCountries } from './countryUtils';
  import { formatConditionForDisplay } from './rulesParser';
  
  /**
   * Generate graph based on view configuration
   */
  export const parseRulesWithView = (rawRules: JsonRule[], viewConfig: ViewConfig): RuleGraph => {
    const nodes: CustomNode[] = [];
    const edges: CustomEdge[] = [];
    
    // Always create rule nodes
    const ruleNodes = createRuleNodes(rawRules);
    nodes.push(...ruleNodes);
  
    // Conditionally add condition nodes and edges
    if (viewConfig.showConditions) {
      const { conditionNodes, conditionEdges } = createConditionNodes(rawRules);
      nodes.push(...conditionNodes);
      edges.push(...conditionEdges);
    }
  
    // Conditionally add country nodes and edges
    if (viewConfig.showCountries) {
      const { countryNodes, countryEdges } = createCountryNodes(rawRules);
      nodes.push(...countryNodes);
      edges.push(...countryEdges);
    }
  
    console.log('Generated graph with view config:', {
      viewConfig,
      totalNodes: nodes.length,
      nodesByType: nodes.reduce((acc, node) => {
        acc[node.type] = (acc[node.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      totalEdges: edges.length
    });
  
    return { nodes, edges };
  };
  
  /**
   * Create rule nodes (always present)
   */
  const createRuleNodes = (rules: JsonRule[]): CustomNode[] => {
    return rules.map((rule, index) => {
      const ruleId = rule.rule_id || `rule-${index}`;
      const conditions = extractConditions(rule.conditions);
      
      return {
        id: ruleId,
        type: 'rule',
        position: { x: 0, y: 0 },
        data: {
          id: ruleId,
          label: rule.rule_text || `Rule ${index + 1}`,
          rule,
          priority: rule.priority || 50,
          eventType: rule.event.type,
          conditionsCount: conditions.length
        } as RuleNodeData
      };
    });
  };
  
  /**
   * Create condition nodes and their edges to rules
   */
  const createConditionNodes = (rules: JsonRule[]): { conditionNodes: CustomNode[]; conditionEdges: CustomEdge[] } => {
    const conditionNodes: CustomNode[] = [];
    const conditionEdges: CustomEdge[] = [];
    const conditionMap = new Map<string, { condition: RuleConditionOperator, rules: Set<string> }>();
  
    // Process conditions from all rules
    rules.forEach((rule, index) => {
      const ruleId = rule.rule_id || `rule-${index}`;
      const conditions = extractConditions(rule.conditions);
  
      conditions.forEach((condition) => {
        if ('fact' in condition) {
          const conditionKey = `${condition.fact}_${condition.operator}_${JSON.stringify(condition.value)}`;
          
          if (!conditionMap.has(conditionKey)) {
            conditionMap.set(conditionKey, {
              condition,
              rules: new Set([ruleId])
            });
          } else {
            conditionMap.get(conditionKey)!.rules.add(ruleId);
          }
        }
      });
    });
  
    // Create condition nodes and edges
    conditionMap.forEach((conditionData, conditionKey) => {
      const conditionId = `condition-${conditionKey}`;
      const display = formatConditionForDisplay(conditionData.condition);
      
      // Create condition node
      conditionNodes.push({
        id: conditionId,
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          id: conditionId,
          label: display.readable,
          condition: conditionData.condition,
          readableText: display.readable
        } as ConditionNodeData
      });
  
      // Create edges from rules to this condition
      conditionData.rules.forEach(ruleId => {
        conditionEdges.push({
          id: `edge-${ruleId}-${conditionId}`,
          source: ruleId,
          target: conditionId,
          type: 'smoothstep',
          animated: false,
          style: { stroke: '#8b5cf6', strokeWidth: 2 },
          label: 'uses'
        });
      });
    });
  
    return { conditionNodes, conditionEdges };
  };
  
  /**
   * Create country nodes and their edges to rules
   */
  const createCountryNodes = (rules: JsonRule[]): { countryNodes: CustomNode[]; countryEdges: CustomEdge[] } => {
    const countryNodes: CustomNode[] = [];
    const countryEdges: CustomEdge[] = [];
    const countryMap = new Map<string, { type: 'applied' | 'adequacy', rules: Set<string> }>();
  
    // Process countries from all rules
    rules.forEach((rule, index) => {
      const ruleId = rule.rule_id || `rule-${index}`;
  
      // Process applied countries
      if (rule.applies_to_countries) {
        rule.applies_to_countries.forEach(country => {
          if (!countryMap.has(country)) {
            countryMap.set(country, { type: 'applied', rules: new Set([ruleId]) });
          } else {
            countryMap.get(country)!.rules.add(ruleId);
          }
        });
      }
  
      // Process adequacy countries
      if (rule.adequacy_countries && rule.adequacy_countries.length > 0) {
        rule.adequacy_countries.forEach(country => {
          const existing = countryMap.get(country);
          if (!existing) {
            countryMap.set(country, { type: 'adequacy', rules: new Set([ruleId]) });
          } else {
            existing.rules.add(ruleId);
            // Adequacy takes priority over applied
            if (existing.type === 'applied') {
              existing.type = 'adequacy';
            }
          }
        });
      }
    });
  
    // Create country nodes and edges
    countryMap.forEach((countryData, countryCode) => {
      const countryId = `country-${countryCode}`;
      
      // Create country node
      countryNodes.push({
        id: countryId,
        type: 'country',
        position: { x: 0, y: 0 },
        data: {
          id: countryId,
          label: getCountryName(countryCode),
          countryCode,
          type: countryData.type,
          rulesCount: countryData.rules.size
        } as CountryNodeData
      });
  
      // Create edges from rules to this country
      countryData.rules.forEach(ruleId => {
        countryEdges.push({
          id: `edge-${ruleId}-${countryId}`,
          source: ruleId,
          target: countryId,
          type: 'smoothstep',
          animated: false,
          style: { 
            stroke: countryData.type === 'adequacy' ? '#22c55e' : '#3b82f6', 
            strokeWidth: 2 
          },
          label: countryData.type === 'adequacy' ? 'adequate' : 'applies'
        });
      });
    });
  
    return { countryNodes, countryEdges };
  };
  
  /**
   * Extract conditions from rule conditions object
   */
  const extractConditions = (conditions: any): RuleConditionOperator[] => {
    const result: RuleConditionOperator[] = [];
    
    if (conditions.all) {
      conditions.all.forEach((condition: any) => {
        if ('fact' in condition) {
          result.push(condition);
        }
      });
    }
    if (conditions.any) {
      conditions.any.forEach((condition: any) => {
        if ('fact' in condition) {
          result.push(condition);
        }
      });
    }
    
    return result;
  };
  
  /**
   * Get view-specific analytics
   */
  export const generateViewAnalytics = (rules: JsonRule[], viewConfig: ViewConfig): RuleAnalytics => {
    const analytics: RuleAnalytics = {
      totalRules: rules.length,
      conditionTypes: {},
      eventTypes: {},
      priorityDistribution: {},
      countryDistribution: {},
      totalConditions: 0,
      totalCountries: 0
    };
  
    const allCountries = new Set<string>();
    let totalConditions = 0;
  
    rules.forEach(rule => {
      // Count event types
      const eventType = rule.event.type;
      analytics.eventTypes[eventType] = (analytics.eventTypes[eventType] || 0) + 1;
  
      // Count priority distribution
      const priority = rule.priority || 50;
      const priorityRange = getPriorityRange(priority);
      analytics.priorityDistribution[priorityRange] = (analytics.priorityDistribution[priorityRange] || 0) + 1;
  
      // Count countries (only if showing countries)
      if (viewConfig.showCountries) {
        if (rule.applies_to_countries) {
          rule.applies_to_countries.forEach(country => {
            analytics.countryDistribution[country] = (analytics.countryDistribution[country] || 0) + 1;
            allCountries.add(country);
          });
        }
        
        if (rule.adequacy_countries && rule.adequacy_countries.length > 0) {
          rule.adequacy_countries.forEach(country => {
            analytics.countryDistribution[country] = (analytics.countryDistribution[country] || 0) + 1;
            allCountries.add(country);
          });
        }
      }
  
      // Count condition types (only if showing conditions)
      if (viewConfig.showConditions) {
        const conditions = extractConditions(rule.conditions);
        totalConditions += conditions.length;
        conditions.forEach(condition => {
          analytics.conditionTypes[condition.fact] = (analytics.conditionTypes[condition.fact] || 0) + 1;
        });
      }
    });
  
    analytics.totalConditions = totalConditions;
    analytics.totalCountries = allCountries.size;
  
    return analytics;
  };
  
  const getPriorityRange = (priority: number): string => {
    if (priority >= 80) return 'High (80-100)';
    if (priority >= 60) return 'Medium (60-79)';
    if (priority >= 40) return 'Low (40-59)';
    return 'Very Low (0-39)';
  };