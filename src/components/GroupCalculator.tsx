import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus, User } from 'lucide-react';
import type { Person, Product } from '@/utils/calculator';
import { calculateGroupCosts, validateProductPrice, validatePositiveNumber } from '@/utils/calculator';

export default function GroupCalculator() {
  const [people, setPeople] = useState<Person[]>([
    {
      id: 1,
      name: '',
      products: [{ id: 1, name: '', price: 0 }],
      hasPysznePay: false
    }
  ]);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [serviceFee, setServiceFee] = useState(0);
  const [groupResults, setGroupResults] = useState<any>(null);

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
      hasPysznePay: false
    }]);
  };

  const removePerson = (id: number) => {
    if (people.length > 1) {
      setPeople(people.filter(p => p.id !== id));
    }
  };

  const updatePerson = (personId: number, field: 'name' | 'hasPysznePay', value: string | boolean) => {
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
      hasPysznePay: false
    }]);
    setDeliveryFee(0);
    setServiceFee(0);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Group Calculator
        </h2>
        <p className="text-gray-600">
          Calculate individual costs for each person in the group
        </p>
      </div>

      {/* People Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              People in Order
            </span>
            <Button onClick={addPerson} size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1" />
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
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label htmlFor={`person-name-${person.id}`}>
                    Person {personIndex + 1} Name
                  </Label>
                  <Input
                    id={`person-name-${person.id}`}
                    placeholder="e.g. John"
                    value={person.name}
                    onChange={(e) => updatePerson(person.id, 'name', e.target.value)}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`pyszne-pay-${person.id}`}
                    checked={person.hasPysznePay}
                    onCheckedChange={(checked) => updatePerson(person.id, 'hasPysznePay', checked as boolean)}
                  />
                  <Label htmlFor={`pyszne-pay-${person.id}`} className="text-sm">
                    Pyszne Pay
                  </Label>
                </div>
                {people.length > 1 && (
                  <Button
                    onClick={() => removePerson(person.id)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Person's Products */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Products</Label>
                  <Button
                    onClick={() => addProductToPerson(person.id)}
                    size="sm"
                    variant="ghost"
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
                    <div className="w-24">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={product.price || ''}
                        onChange={(e) => updatePersonProduct(person.id, product.id, 'price', parseFloat(e.target.value) || 0)}
                        className={!validateProductPrice(product.price) ? 'border-red-500' : ''}
                      />
                    </div>
                    {person.products.length > 1 && (
                      <Button
                        onClick={() => removeProductFromPerson(person.id, product.id)}
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
                <div className="text-xs text-gray-500">
                  Subtotal: {person.products.reduce((sum, p) => sum + (p.price || 0), 0).toFixed(2)} PLN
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
            <CardTitle>Additional Fees</CardTitle>
            <CardDescription>
              Delivery and service fees (shared among all people)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="delivery-fee">Delivery Fee (PLN)</Label>
              <Input
                id="delivery-fee"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={deliveryFee || ''}
                onChange={(e) => setDeliveryFee(Math.max(0, parseFloat(e.target.value) || 0))}
                className={!validatePositiveNumber(deliveryFee) ? 'border-red-500' : ''}
              />
            </div>
            <div>
              <Label htmlFor="service-fee">Service Fee (PLN)</Label>
              <Input
                id="service-fee"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={serviceFee || ''}
                onChange={(e) => setServiceFee(Math.max(0, parseFloat(e.target.value) || 0))}
                className={!validatePositiveNumber(serviceFee) ? 'border-red-500' : ''}
              />
            </div>
            <Button onClick={resetCalculator} variant="outline" className="w-full">
              Reset Calculator
            </Button>
          </CardContent>
        </Card>

        {/* Group Summary */}
        {groupResults && (
          <Card>
            <CardHeader>
              <CardTitle>Group Summary</CardTitle>
              <CardDescription>
                Total costs and breakdown
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>All products total:</span>
                  <span className="font-medium">{groupResults.summary.allProductsSum.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between">
                  <span>Pyszne Pay discounts:</span>
                  <span className="font-medium text-green-600">-{groupResults.summary.totalPysznePayDiscount.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between">
                  <span>Additional fees:</span>
                  <span className="font-medium">{groupResults.summary.totalAdditionalFees.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <span>Total Order Cost:</span>
                  <span>{groupResults.summary.totalCost.toFixed(2)} PLN</span>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  {groupResults.summary.peopleWithPysznePay} of {groupResults.summary.peopleCount} people have Pyszne Pay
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
            <CardTitle>Individual Costs</CardTitle>
            <CardDescription>
              How much each person should pay
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupResults.individualCosts.map((cost: any) => (
                <div key={cost.personId} className="bg-white border-2 border-orange-200 p-4 rounded-lg shadow-sm">
                  <div className="font-medium text-gray-900 mb-2">
                    {cost.personName || `Person ${cost.personId}`}
                  </div>
                  <div className="text-2xl font-bold text-orange-600 mb-2">
                    {cost.totalCost.toFixed(2)} PLN
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Products:</span>
                      <span className="font-medium">{cost.productsSum.toFixed(2)} PLN</span>
                    </div>
                    {cost.pysznePayDiscount > 0 && (
                      <>
                        <div className="flex justify-between text-green-600">
                          <span>Pyszne Pay:</span>
                          <span className="font-medium">-{cost.pysznePayDiscount.toFixed(2)} PLN</span>
                        </div>
                        <div className="flex justify-between">
                          <span>After discount:</span>
                          <span className="font-medium">{cost.productsCostAfterDiscount.toFixed(2)} PLN</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between">
                      <span>Shared fees:</span>
                      <span className="font-medium">{cost.sharedFees.toFixed(2)} PLN</span>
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