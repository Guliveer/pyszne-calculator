import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus, User, Share2, Check, Users, ShoppingCart, DollarSign, Truck, Settings, CreditCard, Calculator, RotateCcw, UserCircle, UserPlus } from 'lucide-react';
import type { Person, Product, GroupCalculatorResult, IndividualCostBreakdown } from '@/utils/calculator';
import { calculateGroupCosts, validateProductPrice, validatePositiveNumber } from '@/utils/calculator';
import { handleNumberKeyDown, parsePositiveNumber } from '@/utils/inputHandling';
import { saveGroupCalculatorData, loadGroupCalculatorData } from '@/utils/storage';
import { generateGroupShareUrl, copyToClipboard, decodeDataFromUrl } from '@/utils/urlSharing';
import type { ShareableGroupData } from '@/utils/urlSharing';
import { CurrencyInput } from '@/components/CurrencyInput';
import { getCurrency, getDiscountServiceName } from '@/utils/config';

interface GroupCalculatorProps {
  sharedData?: ShareableGroupData | null;
}

export default function GroupCalculator({ sharedData }: GroupCalculatorProps) {
  const [people, setPeople] = useState<Person[]>([
    {
      id: 1,
      name: '',
      products: [{ id: 1, name: '', price: 0 }],
      hasOrderDiscount: false
    }
  ]);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [serviceFee, setServiceFee] = useState(0);
  const [groupResults, setGroupResults] = useState<GroupCalculatorResult | null>(null);
  const [shareButtonText, setShareButtonText] = useState('Share');
  const [isSharedData, setIsSharedData] = useState(false);
  // Track if component has been initialized to prevent saving on initial load
  const [isInitialized, setIsInitialized] = useState(false);

  // Load shared data or saved data on component mount
  useEffect(() => {
    // First check for shared data from props (legacy support)
    if (sharedData) {
      setPeople(sharedData.people);
      setDeliveryFee(sharedData.deliveryFee);
      setServiceFee(sharedData.serviceFee);
      setIsSharedData(true);
    } else {
      // Check for shared data in URL query parameters
      const urlSharedData = decodeDataFromUrl();
      if (urlSharedData && urlSharedData.type === 'group') {
        const groupData = urlSharedData.data as ShareableGroupData;
        setPeople(groupData.people);
        setDeliveryFee(groupData.deliveryFee);
        setServiceFee(groupData.serviceFee);
        setIsSharedData(true);
      } else {
        // Load saved data from localStorage
        const savedData = loadGroupCalculatorData();
        if (savedData) {
          setPeople(savedData.people);
          setDeliveryFee(savedData.deliveryFee);
          setServiceFee(savedData.serviceFee);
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
    const hasNonDefaultData = people.some(person =>
      person.name.trim() !== '' ||
      person.hasOrderDiscount ||
      person.products.some(p => p.name.trim() !== '' || p.price > 0)
    ) || deliveryFee > 0 || serviceFee > 0 || people.length > 1;

    if (hasNonDefaultData) {
      saveGroupCalculatorData({
        people,
        deliveryFee,
        serviceFee
      });
    }
  }, [people, deliveryFee, serviceFee, isInitialized, isSharedData]);

  // Calculate group costs
  useEffect(() => {
    const results = calculateGroupCosts({
      people,
      deliveryFee,
      serviceFee
    });
    setGroupResults(results);
  }, [people, deliveryFee, serviceFee]);

  const addPerson = () => {
    const newId = Math.max(...people.map(p => p.id), 0) + 1;
    setPeople([...people, {
      id: newId,
      name: '',
      products: [{ id: 1, name: '', price: 0 }],
      hasOrderDiscount: false
    }]);
  };

  const removePerson = (id: number) => {
    if (people.length > 1) {
      setPeople(people.filter(p => p.id !== id));
    }
  };

  const updatePerson = (personId: number, field: 'name' | 'hasOrderDiscount', value: string | boolean) => {
    setPeople(people.map(p => 
      p.id === personId ? { ...p, [field]: value } : p
    ));
  };

  const addProductToPerson = (personId: number) => {
    setPeople(people.map(p => {
      if (p.id === personId) {
        const newProductId = Math.max(...p.products.map(prod => prod.id), 0) + 1;
        return {
          ...p,
          products: [...p.products, { id: newProductId, name: '', price: 0 }]
        };
      }
      return p;
    }));
  };

  const removeProductFromPerson = (personId: number, productId: number) => {
    setPeople(people.map(p => {
      if (p.id === personId && p.products.length > 1) {
        return {
          ...p,
          products: p.products.filter(prod => prod.id !== productId)
        };
      }
      return p;
    }));
  };

  const updatePersonProduct = (personId: number, productId: number, field: 'name' | 'price', value: string | number) => {
    setPeople(people.map(p => {
      if (p.id === personId) {
        return {
          ...p,
          products: p.products.map(prod => 
            prod.id === productId ? { 
              ...prod, 
              [field]: field === 'price' ? Math.max(0, Number(value)) : value 
            } : prod
          )
        };
      }
      return p;
    }));
  };

  const resetCalculator = () => {
    setPeople([{
      id: 1,
      name: '',
      products: [{ id: 1, name: '', price: 0 }],
      hasOrderDiscount: false
    }]);
    setDeliveryFee(0);
    setServiceFee(0);
    setIsSharedData(false);
  };

  const handleShare = async () => {
    try {
      const shareData: ShareableGroupData = {
        people,
        deliveryFee,
        serviceFee
      };
      
      const shareUrl = generateGroupShareUrl(shareData);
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

  return (
    <div className="space-y-6">
      {/* Header Section with Title and Action Buttons */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground">
            Calculate individual costs for each person in the group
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

      {/* People Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              People in Order
            </span>
            <Button onClick={addPerson} size="sm" variant="default">
              <UserPlus className="h-4 w-4 mr-1" />
              Add Person
            </Button>
          </CardTitle>
          <CardDescription>
            Add each person and their individual products
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {people.map((person, personIndex) => (
            <div key={person.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`person-name-${person.id}`} className="flex items-center">
                      <UserCircle className="h-4 w-4 mr-1" />
                      Person {personIndex + 1} Name
                    </Label>
                    <div className="flex items-center flex-row gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`pyszne-pay-${person.id}`}
                          checked={person.hasOrderDiscount}
                          onCheckedChange={(checked) => updatePerson(person.id, 'hasOrderDiscount', checked as boolean)}
                        />
                        <Label htmlFor={`pyszne-pay-${person.id}`} className="text-sm flex items-center cursor-pointer">
                          <CreditCard className="h-4 w-4 mr-1" />
                          {getDiscountServiceName()}
                        </Label>
                      </div>
                      {people.length > 1 && (
                        <Button
                          onClick={() => removePerson(person.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                          title={`Remove ${person.name || `Person ${personIndex + 1}`}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    <Input
                      id={`person-name-${person.id}`}
                      placeholder="e.g. John"
                      value={person.name}
                      onChange={(e) => updatePerson(person.id, 'name', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Person's Products */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium flex items-center">
                    <ShoppingCart className="h-4 w-4 mr-1" />
                    Products
                  </Label>
                  <Button
                    onClick={() => addProductToPerson(person.id)}
                    size="sm"
                    variant="secondary"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Product
                  </Button>
                </div>
                {person.products.map((product, productIndex) => (
                  <div key={product.id} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Input
                        placeholder={`Product ${productIndex + 1}`}
                        value={product.name}
                        onChange={(e) => updatePersonProduct(person.id, product.id, 'name', e.target.value)}
                      />
                    </div>
                    <div className="w-32">
                      <CurrencyInput
                        placeholder="0.00"
                        value={product.price || 0}
                        onChange={(value) => updatePersonProduct(person.id, product.id, 'price', value)}
                        className={!validateProductPrice(product.price) ? 'border-red-500' : ''}
                      />
                    </div>
                    {person.products.length > 1 && (
                      <Button
                        onClick={() => removeProductFromPerson(person.id, product.id)}
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
                <div className="text-xs text-muted-foreground">
                  Subtotal: {person.products.reduce((sum, p) => sum + (p.price || 0), 0).toFixed(2)} {getCurrency()}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Fees Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Additional Fees
            </CardTitle>
            <CardDescription>
              Delivery and service fees (shared among all people)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>

        {/* Group Summary */}
        {groupResults && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="h-5 w-5 mr-2" />
                Order Summary
              </CardTitle>
              <CardDescription>
                Cost breakdown and total amount
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Per-person breakdown */}
                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-foreground">Cost breakdown:</h4>
                  {groupResults.individualCosts.map((cost: IndividualCostBreakdown) => (
                    <div key={cost.personId} className="text-sm flex justify-between items-center">
                      <span>
                        <span className="font-semibold">
                          {cost.personName || `Person ${cost.personId}`}
                        </span>: {cost.productsSum.toFixed(2)} {getCurrency()}
                        {cost.orderDiscountAmount > 0 && (
                          <span className="text-green-600"> - {cost.orderDiscountAmount.toFixed(2)} {getCurrency()} ({getDiscountServiceName()})</span>
                        )}
                      </span>
                      <span className="font-medium">{cost.individualCost.toFixed(2)} {getCurrency()}</span>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Products total:</span>
                    <span className="font-medium">{groupResults.summary.totalIndividualCosts.toFixed(2)} {getCurrency()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery fee:</span>
                    <span className="font-medium">{deliveryFee.toFixed(2)} {getCurrency()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service fee:</span>
                    <span className="font-medium">{serviceFee.toFixed(2)} {getCurrency()}</span>
                  </div>
                </div>
                
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <span>Total cost:</span>
                  <span>{groupResults.summary.totalCost.toFixed(2)} {getCurrency()}</span>
                </div>
                
                <div className="text-xs text-muted-foreground mt-2">
                  People with {getDiscountServiceName()}: {groupResults.summary.peopleWithOrderDiscount} / {groupResults.summary.peopleCount}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Individual Results */}
      {groupResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="h-5 w-5 mr-2" />
              Individual Costs
            </CardTitle>
            <CardDescription>
              How much each person should pay including shared fees
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupResults.individualCosts.map((cost: IndividualCostBreakdown) => (
                <div key={cost.personId} className="bg-card border-2 border-orange-300 p-4 rounded-lg shadow-sm">
                  <div className="font-medium text-foreground mb-2 flex items-center">
                    <UserCircle className="h-4 w-4 mr-1" />
                    {cost.personName || `Person ${cost.personId}`}
                  </div>
                  <div className="text-2xl font-bold text-orange-600 mb-2">
                    {(cost.individualCost + (deliveryFee + serviceFee) / people.length).toFixed(2)} {getCurrency()}
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div className="flex justify-between">
                      <span>Products:</span>
                      <span className="font-medium">{cost.productsSum.toFixed(2)} {getCurrency()}</span>
                    </div>
                    {cost.orderDiscountAmount > 0 && (
                      <>
                        <div className="flex justify-between text-green-600">
                          <span>{getDiscountServiceName()}:</span>
                          <span className="font-medium">-{cost.orderDiscountAmount.toFixed(2)} {getCurrency()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>After discount:</span>
                          <span className="font-medium">{cost.productsCostAfterDiscount.toFixed(2)} {getCurrency()}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between">
                      <span>Shared fees:</span>
                      <span className="font-medium">{((deliveryFee + serviceFee) / people.length).toFixed(2)} {getCurrency()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}