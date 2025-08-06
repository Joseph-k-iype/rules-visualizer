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
import { getCountryName, extractAllCountries } from './countryUtils';

export const parseRulesData = (rawRules: JsonRule[]): RuleGraph => {
  const nodes: CustomNode[] = [];
  const edges: CustomEdge[] = [];
  const countryMap = new Map<string, { type: 'applied' | 'adequacy', rules: Set<string> }>();
  const conditionMap = new Map<string, { condition: RuleConditionOperator, rules: Set<string> }>();

  // Extract all countries from the rules data dynamically
  const allCountriesFromData = extractAllCountries(rawRules);
  console.log('Countries found in data:', Array.from(allCountriesFromData));

  // First pass: Create rule nodes
  rawRules.forEach((rule, index) => {
    const ruleId = rule.rule_id || `rule-${index}`;
    const conditions = extractConditions(rule.conditions);
    
    const ruleNode: CustomNode = {
      id: ruleId,
      type: 'rule',
      position: { x: 0, y: 0 }, // Will be calculated by layout
      data: {
        id: ruleId,
        label: rule.rule_text || `Rule ${index + 1}`,
        rule,
        priority: rule.priority || 50,
        eventType: rule.event.type,
        conditionsCount: conditions.length
      } as RuleNodeData
    };
    
    nodes.push(ruleNode);

    // Process conditions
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
          // If a country is both applied and adequacy, mark as adequacy (higher priority)
          if (existing.type === 'applied') {
            existing.type = 'adequacy';
          }
        }
      });
    }
  });

  // Second pass: Create condition nodes and edges
  conditionMap.forEach((conditionData, conditionKey) => {
    const conditionId = `condition-${conditionKey}`;
    const display = formatConditionForDisplay(conditionData.condition);
    
    const conditionNode: CustomNode = {
      id: conditionId,
      type: 'condition',
      position: { x: 0, y: 0 },
      data: {
        id: conditionId,
        label: display.readable,
        condition: conditionData.condition,
        readableText: display.readable
      } as ConditionNodeData
    };
    
    nodes.push(conditionNode);

    // Create edges from rules to conditions
    conditionData.rules.forEach(ruleId => {
      edges.push({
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

  // Third pass: Create country nodes and edges
  countryMap.forEach((countryData, countryCode) => {
    const countryId = `country-${countryCode}`;
    
    const countryNode: CustomNode = {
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
    };
    
    nodes.push(countryNode);

    // Create edges from rules to countries
    countryData.rules.forEach(ruleId => {
      edges.push({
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

  return { nodes, edges };
};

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

export const formatConditionForDisplay = (condition: RuleConditionOperator): ConditionDisplay => {
  return {
    fact: condition.fact,
    operator: condition.operator,
    value: condition.value,
    readable: `${condition.fact} ${formatOperator(condition.operator)} ${formatValue(condition.value)}`
  };
};

const formatOperator = (operator: string): string => {
  const operatorMap: Record<string, string> = {
    'equal': '=',
    'notEqual': '≠',
    'greaterThan': '>',
    'lessThan': '<',
    'greaterThanInclusive': '≥',
    'lessThanInclusive': '≤',
    'contains': 'contains',
    'notContains': 'does not contain',
    'in': 'in',
    'notIn': 'not in'
  };
  
  return operatorMap[operator] || operator;
};

const formatValue = (value: any): string => {
  if (Array.isArray(value)) {
    return `[${value.join(', ')}]`;
  }
  if (typeof value === 'string') {
    return `"${value}"`;
  }
  return String(value);
};

export const generateRuleAnalytics = (rules: JsonRule[]): RuleAnalytics => {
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

    // Count countries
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

    // Count condition types
    const conditions = extractConditions(rule.conditions);
    totalConditions += conditions.length;
    conditions.forEach(condition => {
      analytics.conditionTypes[condition.fact] = (analytics.conditionTypes[condition.fact] || 0) + 1;
    });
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

// Export functions that are used by other modules
// Removed duplicate export of parseRulesData