import { getDiscountAmount } from './config';

export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface Person {
  id: number;
  name: string;
  products: Product[];
  hasPysznePay: boolean;
}

export interface IndividualCalculatorInput {
  products: Product[];
  hasPysznePay: boolean;
  deliveryFee: number;
  serviceFee: number;
  totalPeople: number;
}

export interface GroupCalculatorInput {
  people: Person[];
  deliveryFee: number;
  serviceFee: number;
}

export interface IndividualCostBreakdown {
  personId: number;
  personName: string;
  productsSum: number;
  pysznePayDiscount: number;
  productsCostAfterDiscount: number;
  individualCost: number;
}

export interface GroupCalculatorSummary {
  allProductsSum: number;
  totalPysznePayDiscount: number;
  totalIndividualCosts: number;
  totalAdditionalFees: number;
  totalCost: number;
  peopleCount: number;
  peopleWithPysznePay: number;
}

export interface GroupCalculatorResult {
  individualCosts: IndividualCostBreakdown[];
  summary: GroupCalculatorSummary;
}

// Individual cost formula: max(0, persons_products_price - optional_pyszne_pay_discount) + (delivery_fee + service_fee) / amount_of_people
export function calculateIndividualCost(input: IndividualCalculatorInput): number {
  const { products, hasPysznePay, deliveryFee, serviceFee, totalPeople } = input;
  
  const productsSum = products.reduce((sum, product) => sum + Math.max(0, product.price), 0);
  const pysznePayDiscount = hasPysznePay ? getDiscountAmount() : 0;
  const productsCostAfterDiscount = Math.max(0, productsSum - pysznePayDiscount);
  const sharedFees = (deliveryFee + serviceFee) / Math.max(1, totalPeople);
  
  return productsCostAfterDiscount + sharedFees;
}

// Group calculations
export function calculateGroupCosts(input: GroupCalculatorInput): GroupCalculatorResult {
  const { people, deliveryFee, serviceFee } = input;
  
  const individualCosts = people.map(person => {
    const productsSum = person.products.reduce((sum, product) => sum + Math.max(0, product.price), 0);
    const pysznePayDiscount = person.hasPysznePay ? getDiscountAmount() : 0;
    const productsCostAfterDiscount = Math.max(0, productsSum - pysznePayDiscount);
    
    return {
      personId: person.id,
      personName: person.name,
      productsSum,
      pysznePayDiscount,
      productsCostAfterDiscount,
      individualCost: productsCostAfterDiscount
    };
  });

  // Correct total cost calculation: sum all individual costs + delivery + service fees
  const totalIndividualCosts = individualCosts.reduce((sum, cost) => sum + cost.individualCost, 0);
  const totalAdditionalFees = deliveryFee + serviceFee;
  const totalCost = totalIndividualCosts + totalAdditionalFees;
  
  // Calculate summary values for display
  const allProductsSum = people.reduce((sum, person) =>
    sum + person.products.reduce((pSum, product) => pSum + Math.max(0, product.price), 0), 0
  );
  const peopleWithPysznePay = people.filter(person => person.hasPysznePay).length;
  const totalPysznePayDiscount = peopleWithPysznePay * getDiscountAmount();

  return {
    individualCosts,
    summary: {
      allProductsSum,
      totalPysznePayDiscount,
      totalIndividualCosts,
      totalAdditionalFees,
      totalCost,
      peopleCount: people.length,
      peopleWithPysznePay
    }
  };
}

// Validation functions
export function validateProductPrice(price: number): boolean {
  return price >= 0;
}

export function validatePositiveNumber(value: number): boolean {
  return value >= 0;
}

// Test functions
export function testIndividualCalculator() {
  const testCases = [
    {
      name: "Basic individual calculation without Pyszne Pay",
      input: {
        products: [
          { id: 1, name: "Pizza", price: 25.50 },
          { id: 2, name: "Drink", price: 8.00 }
        ],
        hasPysznePay: false,
        deliveryFee: 5.00,
        serviceFee: 2.50,
        totalPeople: 2
      },
      expected: 37.25 // max(0, 25.50 + 8.00 - 0) + (5.00 + 2.50)/2 = 33.50 + 3.75 = 37.25
    },
    {
      name: "Individual calculation with Pyszne Pay",
      input: {
        products: [
          { id: 1, name: "Burger", price: 30.00 }
        ],
        hasPysznePay: true,
        deliveryFee: 4.00,
        serviceFee: 3.00,
        totalPeople: 1
      },
      expected: 12.00 // max(0, 30.00 - 25.00) + (4.00 + 3.00)/1 = 5.00 + 7.00 = 12.00
    },
    {
      name: "Individual calculation with Pyszne Pay - discount larger than products",
      input: {
        products: [
          { id: 1, name: "Small item", price: 10.00 }
        ],
        hasPysznePay: true,
        deliveryFee: 6.00,
        serviceFee: 4.00,
        totalPeople: 1
      },
      expected: 10.00 // max(0, 10.00 - 25.00) + (6.00 + 4.00)/1 = 0.00 + 10.00 = 10.00
    },
    {
      name: "Individual calculation with Pyszne Pay - discount exactly matches products",
      input: {
        products: [
          { id: 1, name: "Medium item", price: 26.00 }
        ],
        hasPysznePay: true,
        deliveryFee: 6.00,
        serviceFee: 4.00,
        totalPeople: 1
      },
      expected: 11.00 // max(0, 26.00 - 25.00) + (6.00 + 4.00)/1 = 1.00 + 10.00 = 11.00
    }
  ];

  console.log("Testing Individual Calculator...");
  testCases.forEach((testCase, index) => {
    const result = calculateIndividualCost(testCase.input);
    const passed = Math.abs(result - testCase.expected) < 0.01;
    
    console.log(`Test ${index + 1}: ${testCase.name}`);
    console.log(`  Expected: ${testCase.expected.toFixed(2)} ${import('./config').then(c => c.getCurrency())}`);
    console.log(`  Got: ${result.toFixed(2)} ${import('./config').then(c => c.getCurrency())}`);
    console.log(`  Status: ${passed ? '✅ PASSED' : '❌ FAILED'}`);
  });
}

export function testGroupCalculator() {
  const testInput = {
    people: [
      {
        id: 1,
        name: "Alice",
        products: [
          { id: 1, name: "Pizza", price: 25.00 }
        ],
        hasPysznePay: true
      },
      {
        id: 2,
        name: "Bob",
        products: [
          { id: 2, name: "Burger", price: 20.00 }
        ],
        hasPysznePay: false
      }
    ],
    deliveryFee: 6.00,
    serviceFee: 4.00
  };

  const result = calculateGroupCosts(testInput);
  
  console.log("Testing Group Calculator...");
  console.log("Individual costs:");
  result.individualCosts.forEach(cost => {
    console.log(`  ${cost.personName}: ${cost.individualCost.toFixed(2)} ${import('./config').then(c => c.getCurrency())} (products: ${cost.productsSum.toFixed(2)}, discount: ${cost.pysznePayDiscount.toFixed(2)})`);
  });
  console.log(`Total cost: ${result.summary.totalCost.toFixed(2)} ${import('./config').then(c => c.getCurrency())}`);
  console.log(`Expected total: ${(Math.max(0, 25.00 - getDiscountAmount()) + Math.max(0, 20.00 - 0) + 6.00 + 4.00).toFixed(2)} ${import('./config').then(c => c.getCurrency())}`);
}