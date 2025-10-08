import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus, Share2, Check, ShoppingCart, DollarSign, Truck, Settings, CreditCard, Calculator, User, RotateCcw } from 'lucide-react';
import type { Product } from '@/utils/calculator';
import { calculateIndividualCost, validateProductPrice, validatePositiveNumber } from '@/utils/calculator';
import { handleNumberKeyDown, parsePositiveNumber, parsePositiveInteger } from '@/utils/inputHandling';
import { saveIndividualCalculatorData, loadIndividualCalculatorData } from '@/utils/storage';
import { generateIndividualShareUrl, copyToClipboard, decodeDataFromUrl } from '@/utils/urlSharing';
import type { ShareableIndividualData } from '@/utils/urlSharing';
import { CurrencyInput } from '@/components/CurrencyInput';
import { getDiscountAmount, getCurrency, getDiscountServiceDisplayText } from '@/utils/config';

interface IndividualCalculatorProps {
  sharedData?: ShareableIndividualData | null;
}

export default function IndividualCalculator({ sharedData }: IndividualCalculatorProps) {
  const [products, setProducts] = useState<Product[]>([
    { id: 1, name: '', price: 0 }
  ]);
  const [hasOrderDiscount, setHasOrderDiscount] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [serviceFee, setServiceFee] = useState(0);
  const [totalPeople, setTotalPeople] = useState(1);
  const [individualCost, setIndividualCost] = useState(0);
  const [shareButtonText, setShareButtonText] = useState('Share');
  const [isSharedData, setIsSharedData] = useState(false);

  // Track if component has been initialized to prevent saving on initial load
  const [isInitialized, setIsInitialized] = useState(false);

  // Load shared data or saved data on component mount
  useEffect(() => {
    // First check for shared data from props (legacy support)
    if (sharedData) {
      setProducts(sharedData.products);
      setHasOrderDiscount(sharedData.hasOrderDiscount);
      setDeliveryFee(sharedData.deliveryFee);
      setServiceFee(sharedData.serviceFee);
      setTotalPeople(sharedData.totalPeople);
      setIsSharedData(true);
    } else {
      // Check for shared data in URL query parameters
      const urlSharedData = decodeDataFromUrl();
      if (urlSharedData && urlSharedData.type === 'individual') {
        const individualData = urlSharedData.data as ShareableIndividualData;
        setProducts(individualData.products);
        setHasOrderDiscount(individualData.hasOrderDiscount);
        setDeliveryFee(individualData.deliveryFee);
        setServiceFee(individualData.serviceFee);
        setTotalPeople(individualData.totalPeople);
        setIsSharedData(true);
      } else {
        // Load saved data from localStorage
        const savedData = loadIndividualCalculatorData();
        if (savedData) {
          setProducts(savedData.products);
          setHasOrderDiscount(savedData.hasOrderDiscount);
          setDeliveryFee(savedData.deliveryFee);
          setServiceFee(savedData.serviceFee);
          setTotalPeople(savedData.totalPeople);
        }
        setIsSharedData(false);
      }
    }
    setIsInitialized(true);
  }, [sharedData]);

  // Save data whenever user makes changes (but not on initial load or for shared data)
  useEffect(() => {
    if (!isInitialized || isSharedData) return;

    // Check if there's any meaningful data to save
    const hasNonDefaultData = products.some(p => p.name.trim() !== '' || p.price > 0) ||
                             hasOrderDiscount ||
                             deliveryFee > 0 ||
                             serviceFee > 0 ||
                             totalPeople > 1;

    if (hasNonDefaultData) {
      saveIndividualCalculatorData({
        products,
        hasOrderDiscount,
        deliveryFee,
        serviceFee,
        totalPeople
      });
    }
  }, [products, hasOrderDiscount, deliveryFee, serviceFee, totalPeople, isInitialized, isSharedData]);

  // Calculate individual cost
  useEffect(() => {
    const cost = calculateIndividualCost({
      products,
      hasOrderDiscount,
      deliveryFee,
      serviceFee,
      totalPeople
    });
    setIndividualCost(cost);
  }, [products, hasOrderDiscount, deliveryFee, serviceFee, totalPeople]);

  const addProduct = () => {
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    setProducts([...products, { id: newId, name: '', price: 0 }]);
  };

  const removeProduct = (id: number) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const updateProduct = (id: number, field: 'name' | 'price', value: string | number) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, [field]: field === 'price' ? Math.max(0, Number(value)) : value } : p
    ));
  };

  const resetCalculator = () => {
    setProducts([{ id: 1, name: '', price: 0 }]);
    setHasOrderDiscount(false);
    setDeliveryFee(0);
    setServiceFee(0);
    setTotalPeople(1);
    setIsSharedData(false);
  };

  const handleShare = async () => {
    try {
      const shareData: ShareableIndividualData = {
        products,
        hasOrderDiscount,
        deliveryFee,
        serviceFee,
        totalPeople
      };
      
      const shareUrl = generateIndividualShareUrl(shareData);
      const success = await copyToClipboard(shareUrl);
      
      if (success) {
        setShareButtonText('Copied!');
        setTimeout(() => setShareButtonText('Share'), 2000);
      } else {
        setShareButtonText('Failed');
        setTimeout(() => setShareButtonText('Share'), 2000);
      }
    } catch (error) {
      console.error('Failed to share:', error);
      setShareButtonText('Failed');
      setTimeout(() => setShareButtonText('Share'), 2000);
    }
  };

  const productsSum = products.reduce((sum, p) => sum + (p.price || 0), 0);
  const orderDiscountAmount = hasOrderDiscount ? getDiscountAmount() : 0;
  const productsCostAfterDiscount = Math.max(0, productsSum - orderDiscountAmount);
  const sharedFees = (deliveryFee + serviceFee) / Math.max(1, totalPeople);

  return (
    <div className="space-y-6">
      {/* Header Section with Title and Action Buttons */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground">
            Calculate your personal cost for your part of the order
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleShare} variant="secondary" size="sm">
            {shareButtonText === 'Copied!' ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied!
              </>
            ) : shareButtonText === 'Failed' ? (
              <>
                <Share2 className="h-4 w-4 mr-2" />
                Failed
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </>
            )}
          </Button>
          <Button onClick={resetCalculator} variant="secondary" size="sm">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Your Products Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Your Products
              </span>
              <Button onClick={addProduct} size="sm" variant="default">
                <Plus className="h-4 w-4 mr-1" />
                Add Product
              </Button>
            </CardTitle>
            <CardDescription>
              Add the products you ordered with their prices
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {products.map((product, index) => (
              <div key={product.id} className="flex gap-2 items-end">
                <div className="flex-1">
                  <Label htmlFor={`product-name-${product.id}`} className="flex items-center mb-2">
                    <ShoppingCart className="h-4 w-4 mr-1" />
                    Product {index + 1}
                  </Label>
                  <Input
                    id={`product-name-${product.id}`}
                    placeholder="e.g. Pizza Margherita"
                    value={product.name}
                    onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                  />
                </div>
                <div className="w-32">
                  <Label htmlFor={`product-price-${product.id}`} className="flex items-center mb-2">
                    <DollarSign className="h-4 w-4 mr-1" />
                    Price ({getCurrency()})
                  </Label>
                  <CurrencyInput
                    id={`product-price-${product.id}`}
                    placeholder="0.00"
                    value={product.price || 0}
                    onChange={(value) => updateProduct(product.id, 'price', value)}
                    className={!validateProductPrice(product.price) ? 'border-red-500' : ''}
                  />
                </div>
                {products.length > 1 && (
                  <Button
                    onClick={() => removeProduct(product.id)}
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            
            <div className="pt-4 border-t">
              <div className="text-sm text-muted-foreground">
                Your products total: <span className="font-semibold">
                  {productsSum.toFixed(2)} {getCurrency()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Settings Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Order Settings
            </CardTitle>
            <CardDescription>
              Configure fees and group size
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Pyszne Pay Discount */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="pyszne-pay"
                checked={hasOrderDiscount}
                onCheckedChange={(checked) => setHasOrderDiscount(checked as boolean)}
              />
              <Label htmlFor="pyszne-pay" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center">
                <CreditCard className="h-4 w-4 mr-1" />
                {getDiscountServiceDisplayText()}
              </Label>
            </div>

            {/* Delivery Fee */}
            <div>
              <Label htmlFor="delivery-fee" className="flex items-center mb-2">
                <Truck className="h-4 w-4 mr-1" />
                Delivery Fee ({getCurrency()})
              </Label>
              <CurrencyInput
                id="delivery-fee"
                placeholder="0.00"
                value={deliveryFee || 0}
                onChange={setDeliveryFee}
                className={!validatePositiveNumber(deliveryFee) ? 'border-red-500' : ''}
              />
            </div>

            {/* Service Fee */}
            <div>
              <Label htmlFor="service-fee" className="flex items-center mb-2">
                <Settings className="h-4 w-4 mr-1" />
                Service Fee ({getCurrency()})
              </Label>
              <CurrencyInput
                id="service-fee"
                placeholder="0.00"
                value={serviceFee || 0}
                onChange={setServiceFee}
                className={!validatePositiveNumber(serviceFee) ? 'border-red-500' : ''}
              />
            </div>

            {/* Total People */}
            <div>
              <Label htmlFor="total-people" className="flex items-center mb-2">
                <User className="h-4 w-4 mr-1" />
                Total People in Order
              </Label>
              <Input
                id="total-people"
                type="number"
                min="1"
                placeholder="1"
                value={totalPeople || ''}
                onChange={(e) => setTotalPeople(parsePositiveInteger(e.target.value, 1))}
                onKeyDown={(e) => {
                  const newValue = handleNumberKeyDown(e, e.currentTarget.value);
                  if (newValue !== null) {
                    setTotalPeople(parsePositiveInteger(newValue, 1));
                  }
                }}
                className="text-right"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Your Cost
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-card border-2 border-orange-300 p-6 rounded-lg shadow-sm">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {individualCost.toFixed(2)} {getCurrency()}
              </div>
              <div className="text-lg text-muted-foreground">
                Your total cost
              </div>
            </div>

            {/* Calculation Breakdown */}
            <div className="mt-4 pt-4 border-t border-border text-sm text-muted-foreground">
              <div className="grid grid-cols-2 gap-2">
                <div>Your products:</div>
                <div className="text-right font-medium">{productsSum.toFixed(2)} {getCurrency()}</div>
                
                {hasOrderDiscount && (
                  <>
                    <div>{getDiscountServiceDisplayText().split(' ')[0]} {getDiscountServiceDisplayText().split(' ')[1]} discount:</div>
                    <div className="text-right text-green-600 font-medium">-{orderDiscountAmount.toFixed(2)} {getCurrency()}</div>
                    <div>Products after discount:</div>
                    <div className="text-right font-medium">{productsCostAfterDiscount.toFixed(2)} {getCurrency()}</div>
                  </>
                )}
                
                <div>Shared fees (per person):</div>
                <div className="text-right font-medium">{sharedFees.toFixed(2)} {getCurrency()}</div>
                
                <div className="font-semibold border-t pt-2 mt-2">Total:</div>
                <div className="text-right font-semibold border-t pt-2 mt-2 text-orange-600">{individualCost.toFixed(2)} {getCurrency()}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}