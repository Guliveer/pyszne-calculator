/**
 * Server-side configuration loader for Astro files
 * This file should only be imported in .astro files (server-side)
 */

import type { AppConfig } from './config';

// Default configuration as fallback
const DEFAULT_CONFIG: AppConfig = {
  platform_name: "Pyszne.pl",
  discount_service_name: "Pyszne Pay",
  discount_amount: 25.00,
  currency: "PLN"
};

/**
 * Load configuration from config.json on the server side
 * This function uses Node.js fs module and should only be called server-side
 */
export async function loadServerConfig(): Promise<AppConfig> {
  try {
    const fs = await import('fs');
    const path = await import('path');
    const configPath = path.resolve(process.cwd(), 'config.json');
    const configData = fs.readFileSync(configPath, 'utf-8');
    const config = JSON.parse(configData) as AppConfig;
    
    // Validate configuration
    return validateConfig(config);
  } catch (error) {
    console.warn('Failed to load config on server:', error);
    return DEFAULT_CONFIG;
  }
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
