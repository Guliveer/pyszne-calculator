import type { IndividualCalculatorData, GroupCalculatorData } from './storage';
import { compressDataUltraShort, smartDecompressData } from './urlCompression';

// Types for URL sharing
export type ShareableDataType = 'individual' | 'group';

export interface ShareableIndividualData extends IndividualCalculatorData {}

export interface ShareableGroupData extends GroupCalculatorData {}

export type ShareableData = ShareableIndividualData | ShareableGroupData;

export interface SharedUrlData {
  type: ShareableDataType;
  data: ShareableData;
}

/**
 * Decode URL parameters back to calculator data (ultra-short format only)
 */
export function decodeDataFromUrl(url?: string): SharedUrlData | null {
  try {
    const urlObj = new URL(url || window.location.href);
    
    // Check for ultra-compressed format only
    const ultraCompressedParam = urlObj.searchParams.get('order');
    if (ultraCompressedParam) {
      try {
        const decompressed = smartDecompressData(ultraCompressedParam);
        if (decompressed) {
          return decompressed;
        }
      } catch (decompressionError) {
        console.warn('Ultra-short decompression failed:', decompressionError);
      }
    }
    
    return null;
  } catch (error) {
    console.error('Failed to decode data from URL:', error);
    return null;
  }
}

/**
 * Generate shareable URL for individual calculator data using query-based format
 */
export function generateIndividualShareUrl(data: ShareableIndividualData): string {
  try {
    const ultraCompressedData = compressDataUltraShort(data, 'individual');
    return `${window.location.origin}/individual/?order=${ultraCompressedData}`;
  } catch (error) {
    console.error('Failed to generate individual share URL:', error);
    throw new Error('Failed to create shareable URL');
  }
}

/**
 * Generate shareable URL for group calculator data using query-based format
 */
export function generateGroupShareUrl(data: ShareableGroupData): string {
  try {
    const ultraCompressedData = compressDataUltraShort(data, 'group');
    return `${window.location.origin}/group/?order=${ultraCompressedData}`;
  } catch (error) {
    console.error('Failed to generate group share URL:', error);
    throw new Error('Failed to create shareable URL');
  }
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for older browsers or non-secure contexts
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      return success;
    }
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Check if current URL contains shared data (ultra-short format only)
 */
export function hasSharedDataInUrl(): boolean {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.has('order');
}

/**
 * Clear shared data from URL without page reload (ultra-short format only)
 */
export function clearSharedDataFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('order');
    window.history.replaceState({}, '', url.toString());
  } catch (error) {
    console.error('Failed to clear shared data from URL:', error);
  }
}

/**
 * Sanitize and validate shared data to prevent XSS and ensure data integrity
 */
export function sanitizeSharedData(data: ShareableData, type: ShareableDataType): ShareableData {
  if (type === 'individual') {
    const individualData = data as ShareableIndividualData;
    return {
      products: individualData.products.map(product => ({
        id: Math.max(1, Math.floor(Math.abs(Number(product.id)) || 1)),
        name: String(product.name || '').slice(0, 100), // Limit name length
        price: Math.max(0, Math.min(10000, Number(product.price) || 0)) // Reasonable price limits
      })),
      hasOrderDiscount: Boolean(individualData.hasOrderDiscount),
      deliveryFee: Math.max(0, Math.min(1000, Number(individualData.deliveryFee) || 0)),
      serviceFee: Math.max(0, Math.min(1000, Number(individualData.serviceFee) || 0)),
      totalPeople: Math.max(1, Math.min(100, Math.floor(Number(individualData.totalPeople) || 1)))
    };
  } else {
    const groupData = data as ShareableGroupData;
    return {
      people: groupData.people.slice(0, 20).map(person => ({ // Limit to 20 people
        id: Math.max(1, Math.floor(Math.abs(Number(person.id)) || 1)),
        name: String(person.name || '').slice(0, 50), // Limit name length
        products: person.products.slice(0, 20).map(product => ({ // Limit to 20 products per person
          id: Math.max(1, Math.floor(Math.abs(Number(product.id)) || 1)),
          name: String(product.name || '').slice(0, 100),
          price: Math.max(0, Math.min(10000, Number(product.price) || 0))
        })),
        hasOrderDiscount: Boolean(person.hasOrderDiscount)
      })),
      deliveryFee: Math.max(0, Math.min(1000, Number(groupData.deliveryFee) || 0)),
      serviceFee: Math.max(0, Math.min(1000, Number(groupData.serviceFee) || 0))
    };
  }
}
