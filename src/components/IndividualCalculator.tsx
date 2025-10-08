import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus } from 'lucide-react';
import type { Product } from '@/utils/calculator';
import { calculateIndividualCost, validateProductPrice, validatePositiveNumber } from '@/utils/calculator';

export default function IndividualCalculator() {
  const [products, setProducts] = useState<Product[]>([
    { id: 1, name: '', price: 0 }
  ]);
  const [hasPysznePay, setHasPysznePay] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [serviceFee, setServiceFee] = useState(0);
  const [totalPeople, setTotalPeople] = useState(1);
  const [individualCost, setIndividualCost] = useState(0);

  // Calculate individual cost
  useEffect(() => {
    const cost = calculateIndividualCost({
      products,
      hasPysznePay,
      deliveryFee,
      serviceFee,
      totalPeople
    });
    setIndividualCost(cost);
  }, [products, hasPysznePay, deliveryFee, serviceFee, totalPeople]);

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
    setHasPysznePay(false);
    setDeliveryFee(0);
    setServiceFee(0);
    setTotalPeople(1);
  };

  const productsSum = products.reduce((sum, p) => sum + (p.price || 0), 0);
  const pysznePayDiscount = hasPysznePay ? 25 : 0;
  const productsCostAfterDiscount = Math.max(0, productsSum - pysznePayDiscount);
  const sharedFees = (deliveryFee + serviceFee) / Math.max(1, totalPeople);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Individual Calculator
        </h2>
        <p className="text-gray-600">
          Calculate your personal cost for your part of the order
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Your Products Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Your Products
              <Button onClick={addProduct} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-1" />
                Add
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
                  <Label htmlFor={`product-name-${product.id}`}>
                    Product {index + 1}
                  </Label>
                  <Input
                    id={`product-name-${product.id}`}
                    placeholder="e.g. Pizza Margherita"
                    value={product.name}
                    onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                  />
                </div>
                <div className="w-24">
                  <Label htmlFor={`product-price-${product.id}`}>
                    Price (PLN)
                  </Label>
                  <Input
                    id={`product-price-${product.id}`}
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={product.price || ''}
                    onChange={(e) => updateProduct(product.id, 'price', parseFloat(e.target.value) || 0)}
                    className={!validateProductPrice(product.price) ? 'border-red-500' : ''}
                  />
                </div>
                {products.length > 1 && (
                  <Button
                    onClick={() => removeProduct(product.id)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            
            <div className="pt-4 border-t">
              <div className="text-sm text-gray-600">
                Your products total: <span className="font-semibold">
                  {productsSum.toFixed(2)} PLN
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Settings Section */}
        <Card>
          <CardHeader>
            <CardTitle>Order Settings</CardTitle>
            <CardDescription>
              Configure fees and group size
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Pyszne Pay Discount */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="pyszne-pay"
                checked={hasPysznePay}
                onCheckedChange={(checked) => setHasPysznePay(checked as boolean)}
              />
              <Label htmlFor="pyszne-pay" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Pyszne Pay (-25 PLN)
              </Label>
            </div>

            {/* Delivery Fee */}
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

            {/* Service Fee */}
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

            {/* Total People */}
            <div>
              <Label htmlFor="total-people">Total People in Order</Label>
              <Input
                id="total-people"
                type="number"
                min="1"
                placeholder="1"
                value={totalPeople || ''}
                onChange={(e) => setTotalPeople(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>

            {/* Reset Button */}
            <Button onClick={resetCalculator} variant="outline" className="w-full">
              Reset Calculator
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Cost</CardTitle>
          <CardDescription>
            Formula: max(0, your products - Pyszne Pay discount) + (delivery fee + service fee) / total people
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-white border-2 border-orange-200 p-6 rounded-lg shadow-sm">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {individualCost.toFixed(2)} PLN
              </div>
              <div className="text-lg text-gray-600">
                your total cost
              </div>
            </div>

            {/* Calculation Breakdown */}
            <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-600">
              <div className="grid grid-cols-2 gap-2">
                <div>Your products:</div>
                <div className="text-right font-medium">{productsSum.toFixed(2)} PLN</div>
                
                {hasPysznePay && (
                  <>
                    <div>Pyszne Pay discount:</div>
                    <div className="text-right text-green-600 font-medium">-{pysznePayDiscount.toFixed(2)} PLN</div>
                    <div>Products after discount:</div>
                    <div className="text-right font-medium">{productsCostAfterDiscount.toFixed(2)} PLN</div>
                  </>
                )}
                
                <div>Shared fees (per person):</div>
                <div className="text-right font-medium">{sharedFees.toFixed(2)} PLN</div>
                
                <div className="font-semibold border-t pt-2 mt-2">Total:</div>
                <div className="text-right font-semibold border-t pt-2 mt-2 text-orange-600">{individualCost.toFixed(2)} PLN</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}