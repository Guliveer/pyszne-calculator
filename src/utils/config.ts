/**
 * Configuration utility for the Pyszne order calculator
 * Loads configuration from config.json and provides type-safe access
 */

export interface AppConfig {
  platform_name: string;
  discount_service_name: string;
  discount_amount: number;
  currency: string;
}

// Default configuration as fallback
const DEFAULT_CONFIG: AppConfig = {
  platform_name: "Pyszne.pl",
  discount_service_name: "Pyszne Pay",
  discount_amount: 25.00,
  currency: "PLN"
};

let cachedConfig: AppConfig | null = null;

/**
 * Load configuration from config.json
 * Uses caching to avoid multiple fetch requests
 */
export async function loadConfig(): Promise<AppConfig> {
  // Return cached config if available
  if (cachedConfig) {
    return cachedConfig;
  }

  try {
    // In Astro, we need to handle both server and client contexts
    if (typeof window === 'undefined') {
      // Server-side: use dynamic import for Node.js
      try {
        const fs = await import('fs');
        const path = await import('path');
        const configPath = path.resolve(process.cwd(), 'config.json');
        const configData = fs.readFileSync(configPath, 'utf-8');
        const config = JSON.parse(configData) as AppConfig;
        
        // Validate configuration
        const validatedConfig = validateConfig(config);
        cachedConfig = validatedConfig;
        return validatedConfig;
      } catch (serverError) {
        console.warn('Failed to load config on server:', serverError);
        cachedConfig = DEFAULT_CONFIG;
        return DEFAULT_CONFIG;
      }
    } else {
      // Client-side: use fetch
      try {
        const response = await fetch('/config.json');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const config = await response.json() as AppConfig;
        
        // Validate configuration
        const validatedConfig = validateConfig(config);
        cachedConfig = validatedConfig;
        return validatedConfig;
      } catch (clientError) {
        console.warn('Failed to load config on client:', clientError);
        cachedConfig = DEFAULT_CONFIG;
        return DEFAULT_CONFIG;
      }
    }
  } catch (error) {
    console.error('Unexpected error loading configuration:', error);
    cachedConfig = DEFAULT_CONFIG;
    return DEFAULT_CONFIG;
  }
}

/**
 * Get configuration synchronously (returns cached config or default)
 * Use this only after loadConfig() has been called at least once
 */
export function getConfig(): AppConfig {
  return cachedConfig || DEFAULT_CONFIG;
}

/**
 * Validate and sanitize configuration values
 */
function validateConfig(config: any): AppConfig {
  const validated: AppConfig = {
    platform_name: typeof config.platform_name === 'string' && config.platform_name.trim() 
      ? config.platform_name.trim() 
      : DEFAULT_CONFIG.platform_name,
    
    discount_service_name: typeof config.discount_service_name === 'string' && config.discount_service_name.trim()
      ? config.discount_service_name.trim()
      : DEFAULT_CONFIG.discount_service_name,
    
    discount_amount: typeof config.discount_amount === 'number' && config.discount_amount >= 0
      ? config.discount_amount
      : DEFAULT_CONFIG.discount_amount,
    
    currency: typeof config.currency === 'string' && config.currency.trim()
      ? config.currency.trim().toUpperCase()
      : DEFAULT_CONFIG.currency
  };

  return validated;
}

/**
 * Reset cached configuration (useful for testing)
 */
export function resetConfigCache(): void {
  cachedConfig = null;
}

/**
 * Convenience functions for commonly used config values
 */
export function getPlatformName(): string {
  return getConfig().platform_name;
}

export function getDiscountServiceName(): string {
  return getConfig().discount_service_name;
}

export function getDiscountAmount(): number {
  return getConfig().discount_amount;
}

export function getCurrency(): string {
  return getConfig().currency;
}

/**
 * Format currency amount with the configured currency
 */
export function formatCurrency(amount: number): string {
  const currency = getCurrency();
  return `${amount.toFixed(2)} ${currency}`;
}

/**
 * Get discount service display text with amount
 */
export function getDiscountServiceDisplayText(): string {
  const serviceName = getDiscountServiceName();
  const amount = getDiscountAmount();
  const currency = getCurrency();
  return `${serviceName} (-${amount} ${currency})`;
}