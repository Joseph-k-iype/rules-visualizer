import { JsonRule } from '../types/rules';

// Comprehensive country code to name mapping
const COUNTRY_NAMES: Record<string, string> = {
  // From the provided JSON data
  'US': 'United States',
  'GB': 'United Kingdom', 
  'EU': 'European Union',
  'CA': 'Canada',
  'CH': 'Switzerland',
  'NZ': 'New Zealand',
  'JP': 'Japan',
  'KR': 'South Korea',
  'IL': 'Israel',
  
  // Additional common ISO codes for extensibility
  'DE': 'Germany',
  'FR': 'France',
  'IT': 'Italy',
  'ES': 'Spain',
  'AU': 'Australia',
  'BR': 'Brazil',
  'CN': 'China',
  'IN': 'India',
  'RU': 'Russia',
  'MX': 'Mexico',
  'AR': 'Argentina',
  'SG': 'Singapore',
  'NO': 'Norway',
  'SE': 'Sweden',
  'DK': 'Denmark',
  'FI': 'Finland',
  'AT': 'Austria',
  'BE': 'Belgium',
  'NL': 'Netherlands',
  'PL': 'Poland',
  'CZ': 'Czech Republic',
  'HU': 'Hungary',
  'PT': 'Portugal',
  'GR': 'Greece',
  'IE': 'Ireland',
  'IS': 'Iceland',
  'LI': 'Liechtenstein',
  'LU': 'Luxembourg',
  'MT': 'Malta',
  'SK': 'Slovakia',
  'SI': 'Slovenia',
  'EE': 'Estonia',
  'LV': 'Latvia',
  'LT': 'Lithuania',
  'CY': 'Cyprus',
  'BG': 'Bulgaria',
  'RO': 'Romania',
  'HR': 'Croatia',
  'ZA': 'South Africa',
  'EG': 'Egypt',
  'NG': 'Nigeria',
  'KE': 'Kenya',
  'MA': 'Morocco',
  'TH': 'Thailand',
  'VN': 'Vietnam',
  'ID': 'Indonesia',
  'MY': 'Malaysia',
  'PH': 'Philippines',
  'TW': 'Taiwan',
  'HK': 'Hong Kong',
  'TR': 'Turkey',
  'SA': 'Saudi Arabia',
  'AE': 'United Arab Emirates',
  'QA': 'Qatar',
  'KW': 'Kuwait',
  'BH': 'Bahrain',
  'OM': 'Oman',
  'JO': 'Jordan',
  'LB': 'Lebanon',
  'UA': 'Ukraine',
  'BY': 'Belarus',
  'MD': 'Moldova',
  'GE': 'Georgia',
  'AM': 'Armenia',
  'AZ': 'Azerbaijan',
  'KZ': 'Kazakhstan',
  'UZ': 'Uzbekistan',
  'KG': 'Kyrgyzstan',
  'TJ': 'Tajikistan',
  'TM': 'Turkmenistan',
  'MN': 'Mongolia',
  'PK': 'Pakistan',
  'BD': 'Bangladesh',
  'LK': 'Sri Lanka',
  'NP': 'Nepal',
  'BT': 'Bhutan',
  'MV': 'Maldives',
  'AF': 'Afghanistan',
  'IR': 'Iran',
  'IQ': 'Iraq',
  'SY': 'Syria',
  'YE': 'Yemen'
};

// Comprehensive flag emoji mapping
const FLAG_EMOJIS: Record<string, string> = {
  'US': '🇺🇸', 'GB': '🇬🇧', 'EU': '🇪🇺', 'CA': '🇨🇦', 'CH': '🇨🇭', 
  'NZ': '🇳🇿', 'JP': '🇯🇵', 'KR': '🇰🇷', 'IL': '🇮🇱', 'DE': '🇩🇪',
  'FR': '🇫🇷', 'IT': '🇮🇹', 'ES': '🇪🇸', 'AU': '🇦🇺', 'BR': '🇧🇷',
  'CN': '🇨🇳', 'IN': '🇮🇳', 'RU': '🇷🇺', 'MX': '🇲🇽', 'AR': '🇦🇷',
  'SG': '🇸🇬', 'NO': '🇳🇴', 'SE': '🇸🇪', 'DK': '🇩🇰', 'FI': '🇫🇮',
  'AT': '🇦🇹', 'BE': '🇧🇪', 'NL': '🇳🇱', 'PL': '🇵🇱', 'CZ': '🇨🇿',
  'HU': '🇭🇺', 'PT': '🇵🇹', 'GR': '🇬🇷', 'IE': '🇮🇪', 'IS': '🇮🇸',
  'LI': '🇱🇮', 'LU': '🇱🇺', 'MT': '🇲🇹', 'SK': '🇸🇰', 'SI': '🇸🇮',
  'EE': '🇪🇪', 'LV': '🇱🇻', 'LT': '🇱🇹', 'CY': '🇨🇾', 'BG': '🇧🇬',
  'RO': '🇷🇴', 'HR': '🇭🇷', 'ZA': '🇿🇦', 'EG': '🇪🇬', 'NG': '🇳🇬',
  'KE': '🇰🇪', 'MA': '🇲🇦', 'TH': '🇹🇭', 'VN': '🇻🇳', 'ID': '🇮🇩',
  'MY': '🇲🇾', 'PH': '🇵🇭', 'TW': '🇹🇼', 'HK': '🇭🇰', 'TR': '🇹🇷',
  'SA': '🇸🇦', 'AE': '🇦🇪', 'QA': '🇶🇦', 'KW': '🇰🇼', 'BH': '🇧🇭',
  'OM': '🇴🇲', 'JO': '🇯🇴', 'LB': '🇱🇧', 'UA': '🇺🇦', 'BY': '🇧🇾',
  'MD': '🇲🇩', 'GE': '🇬🇪', 'AM': '🇦🇲', 'AZ': '🇦🇿', 'KZ': '🇰🇿',
  'UZ': '🇺🇿', 'KG': '🇰🇬', 'TJ': '🇹🇯', 'TM': '🇹🇲', 'MN': '🇲🇳',
  'PK': '🇵🇰', 'BD': '🇧🇩', 'LK': '🇱🇰', 'NP': '🇳🇵', 'BT': '🇧🇹',
  'MV': '🇲🇻', 'AF': '🇦🇫', 'IR': '🇮🇷', 'IQ': '🇮🇶', 'SY': '🇸🇾',
  'YE': '🇾🇪'
};

/**
 * Get the full name for a country code
 */
export const getCountryName = (code: string): string => {
  return COUNTRY_NAMES[code] || code;
};

/**
 * Get the flag emoji for a country code
 */
export const getFlagEmoji = (code: string): string => {
  return FLAG_EMOJIS[code] || '🏳️';
};

/**
 * Extract all unique country codes from the rules data
 */
export const extractAllCountries = (rules: JsonRule[]): Set<string> => {
  const countries = new Set<string>();
  
  rules.forEach(rule => {
    // Add countries from applies_to_countries
    if (rule.applies_to_countries) {
      rule.applies_to_countries.forEach(country => countries.add(country));
    }
    
    // Add countries from adequacy_countries  
    if (rule.adequacy_countries && rule.adequacy_countries.length > 0) {
      rule.adequacy_countries.forEach(country => countries.add(country));
    }
    
    // Extract countries from condition values (like the notIn array)
    if (rule.conditions) {
      const extractFromConditions = (conditions: any) => {
        if (conditions.all) {
          conditions.all.forEach((condition: any) => {
            if (condition.value && Array.isArray(condition.value)) {
              condition.value.forEach((val: any) => {
                // Check if the value looks like a country code (2-3 uppercase letters)
                if (typeof val === 'string' && /^[A-Z]{2,3}$/.test(val)) {
                  countries.add(val);
                }
              });
            }
          });
        }
        
        if (conditions.any) {
          conditions.any.forEach((condition: any) => {
            if (condition.value && Array.isArray(condition.value)) {
              condition.value.forEach((val: any) => {
                if (typeof val === 'string' && /^[A-Z]{2,3}$/.test(val)) {
                  countries.add(val);
                }
              });
            }
          });
        }
      };
      
      extractFromConditions(rule.conditions);
    }
  });
  
  return countries;
};

/**
 * Check if a country code is known
 */
export const isKnownCountry = (code: string): boolean => {
  return code in COUNTRY_NAMES;
};

/**
 * Get all available countries in the system
 */
export const getAllKnownCountries = (): Array<{code: string, name: string, flag: string}> => {
  return Object.keys(COUNTRY_NAMES).map(code => ({
    code,
    name: COUNTRY_NAMES[code],
    flag: FLAG_EMOJIS[code] || '🏳️'
  }));
};

/**
 * Add a new country mapping dynamically
 */
export const addCountryMapping = (code: string, name: string, flag?: string): void => {
  COUNTRY_NAMES[code] = name;
  if (flag) {
    FLAG_EMOJIS[code] = flag;
  }
};