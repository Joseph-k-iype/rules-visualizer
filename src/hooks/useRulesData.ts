import { useState, useEffect } from 'react';
import { JsonRule, RuleAnalytics } from '../types/rules';
import { ViewConfig } from '../types/viewControls';
import { generateViewAnalytics } from '../utils/adaptiveRulesParser';

interface UseRulesDataReturn {
  rules: JsonRule[];
  analytics: RuleAnalytics | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useRulesData = (filePath: string = '/json_rules_engine_format.json'): UseRulesDataReturn => {
  const [rules, setRules] = useState<JsonRule[]>([]);
  const [analytics, setAnalytics] = useState<RuleAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRules = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching rules from:', filePath);
      const response = await fetch(filePath);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch rules: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Raw data fetched:', data);
      
      // Handle both array and single rule formats
      const rulesArray: JsonRule[] = Array.isArray(data) ? data : [data];
      
      if (rulesArray.length === 0) {
        throw new Error('No rules found in the file');
      }

      // Validate rule structure
      const validRules = rulesArray.filter(rule => {
        const hasBasicStructure = rule.conditions && rule.event;
        if (!hasBasicStructure) {
          console.warn('Invalid rule found:', rule);
        }
        return hasBasicStructure;
      });

      if (validRules.length === 0) {
        throw new Error('No valid rules found. Rules must have conditions and event properties.');
      }

      if (validRules.length < rulesArray.length) {
        console.warn(`${rulesArray.length - validRules.length} invalid rules were filtered out`);
      }

      console.log('Valid rules processed:', validRules.length);
      setRules(validRules);
      
      // Generate analytics with default view (rules only initially)
      const defaultViewConfig: ViewConfig = {
        showRules: true,
        showConditions: false,
        showCountries: false
      };
      const analyticsData = generateViewAnalytics(validRules, defaultViewConfig);
      console.log('Generated analytics:', analyticsData);
      setAnalytics(analyticsData);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Error fetching rules:', err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, [filePath]);

  const refetch = () => {
    fetchRules();
  };

  return {
    rules,
    analytics,
    loading,
    error,
    refetch
  };
};