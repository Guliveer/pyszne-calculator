/**
 * Configuration utility for the order calculator
 * Loads configuration from config.json and provides type-safe access
 */

import cfg from '../../config.json';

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

// Validate and cache the imported configuration
const validatedConfig = validateConfig(cfg);

/**
 * Load configuration from config.json
 * Returns the pre-loaded and validated configuration synchronously
 */
export async function loadConfig(): Promise<AppConfig> {
  return validatedConfig;
}

/**
 * Get configuration synchronously
 */
export function getConfig(): AppConfig {
  return validatedConfig;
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
 * Note: With direct import, configuration is loaded at module initialization
 */
export function resetConfigCache(): void {
  // No-op: Configuration is now loaded directly via import and cannot be reset
  console.warn('resetConfigCache() is deprecated with direct import approach');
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