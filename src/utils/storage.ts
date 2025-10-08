import type { Product, Person } from './calculator';

// Storage keys for different calculator types
export const STORAGE_KEYS = {
  INDIVIDUAL_CALCULATOR: 'pyszne-individual-calculator',
  GROUP_CALCULATOR: 'pyszne-group-calculator'
} as const;

// Interface for stored data with expiration
interface StoredData<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

// Interface for individual calculator data
export interface IndividualCalculatorData {
  products: Product[];
  hasOrderDiscount: boolean;
  deliveryFee: number;
  serviceFee: number;
  totalPeople: number;
}

// Interface for group calculator data
export interface GroupCalculatorData {
  people: Person[];
  deliveryFee: number;
  serviceFee: number;
}

/**
 * Get the end of the current day timestamp (23:59:59.999)
 */
function getEndOfDayTimestamp(): number {
  const now = new Date();
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return endOfDay.getTime();
}

/**
 * Check if localStorage is available
 */
function isLocalStorageAvailable(): boolean {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Save data to localStorage with daily expiration
 */
export function saveToStorage<T>(key: string, data: T): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage is not available');
    return false;
  }

  try {
    const now = Date.now();
    const expiresAt = getEndOfDayTimestamp();
    
    const storedData: StoredData<T> = {
      data,
      timestamp: now,
      expiresAt
    };

    localStorage.setItem(key, JSON.stringify(storedData));
    return true;
  } catch (error) {
    console.error('Failed to save data to localStorage:', error);
    return false;
  }
}

/**
 * Load data from localStorage and check expiration
 */
export function loadFromStorage<T>(key: string): T | null {
  if (!isLocalStorageAvailable()) {
    return null;
  }

  try {
    const stored = localStorage.getItem(key);
    if (!stored) {
      return null;
    }

    const storedData: StoredData<T> = JSON.parse(stored);
    const now = Date.now();

    // Check if data has expired
    if (now > storedData.expiresAt) {
      // Data has expired, remove it
      localStorage.removeItem(key);
      return null;
    }

    return storedData.data;
  } catch (error) {
    console.error('Failed to load data from localStorage:', error);
    // Remove corrupted data
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore cleanup errors
    }
    return null;
  }
}

/**
 * Clear expired data from localStorage
 */
export function clearExpiredData(): void {
  if (!isLocalStorageAvailable()) {
    return;
  }

  const now = Date.now();
  const keysToRemove: string[] = [];

  try {
    // Check all localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      // Only check our app's keys
      if (key.startsWith('pyszne-')) {
        try {
          const stored = localStorage.getItem(key);
          if (stored) {
            const storedData: StoredData<any> = JSON.parse(stored);
            if (now > storedData.expiresAt) {
              keysToRemove.push(key);
            }
          }
        } catch {
          // If we can't parse the data, it's corrupted, so remove it
          keysToRemove.push(key);
        }
      }
    }

    // Remove expired keys
    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore removal errors
      }
    });
  } catch (error) {
    console.error('Failed to clear expired data:', error);
  }
}

/**
 * Clear all calculator data from localStorage
 */
export function clearAllCalculatorData(): void {
  if (!isLocalStorageAvailable()) {
    return;
  }

  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Failed to clear calculator data:', error);
  }
}

/**
 * Save individual calculator data
 */
export function saveIndividualCalculatorData(data: IndividualCalculatorData): boolean {
  return saveToStorage(STORAGE_KEYS.INDIVIDUAL_CALCULATOR, data);
}

/**
 * Load individual calculator data
 */
export function loadIndividualCalculatorData(): IndividualCalculatorData | null {
  return loadFromStorage<IndividualCalculatorData>(STORAGE_KEYS.INDIVIDUAL_CALCULATOR);
}

/**
 * Save group calculator data
 */
export function saveGroupCalculatorData(data: GroupCalculatorData): boolean {
  return saveToStorage(STORAGE_KEYS.GROUP_CALCULATOR, data);
}

/**
 * Load group calculator data
 */
export function loadGroupCalculatorData(): GroupCalculatorData | null {
  return loadFromStorage<GroupCalculatorData>(STORAGE_KEYS.GROUP_CALCULATOR);
}

// Initialize cleanup on module load
if (typeof window !== 'undefined') {
  // Clear expired data when the module loads
  clearExpiredData();
}