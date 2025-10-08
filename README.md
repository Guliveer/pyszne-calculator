# Pyszne.pl Order Calculator

A web application for calculating the total cost of Pyszne.pl orders for individuals and groups.

## Features

- **Individual Calculator**: Calculate your personal cost for your part of the order
- **Group Calculator**: Calculate individual costs for each person in a group order with detailed breakdown
- **Per-person Pyszne Pay discount**: 25 PLN discount applied individually to each person who has it
- **Dynamic product management**: Add and remove products dynamically
- **Cost sharing**: Automatic division of delivery and service fees among all people
- **Input validation**: Non-negative price validation and error handling
- **Responsive design**: Works on all devices
- **English interface**: Complete English localization

## Formulas

### Individual Cost
```
Individual Cost = (person's_products_price - optional_pyszne_pay_discount) + (delivery_fee + service_fee) / amount_of_people
```

### Group Total Cost
```
Total Cost = (all_products_prices - optional_pyszne_pay_discount * amount_of_people_with_activated_pyszne_pay) + (delivery_fee + service_fee)
```

## Technologies

- **Astro** - Web framework
- **React** - UI library
- **TypeScript** - Typed JavaScript
- **Tailwind CSS** - CSS framework
- **shadcn/ui** - UI components
- **Lucide React** - Icons

## Installation and Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd pyszne-order-calculator-astro
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and go to `http://localhost:4321`

## Usage

### Individual Calculator
1. **Add your products**: Enter names and prices of products you ordered
2. **Configure settings**:
   - Check "I have Pyszne Pay discount" if you have the 25 PLN discount
   - Enter delivery fee
   - Enter service fee
   - Specify total number of people in the order
3. **View result**: The app automatically calculates your personal cost

### Group Calculator
1. **Add people**: Add each person in the group
2. **Add products per person**: For each person, add their individual products and prices
3. **Set Pyszne Pay status**: Check the box for people who have Pyszne Pay discount
4. **Configure fees**: Enter delivery and service fees (shared among all people)
5. **View results**: See individual costs for each person and total order summary

## Examples

### Individual Calculator Example:
- Your products: 25.50 PLN + 8.00 PLN = 33.50 PLN
- Pyszne Pay discount: 0 PLN (not checked)
- Delivery fee: 5.00 PLN
- Service fee: 2.50 PLN
- Total people: 2

**Calculation**: (33.50 - 0) + (5.00 + 2.50) / 2 = 33.50 + 3.75 = **37.25 PLN**

### Group Calculator Example:
- Alice: 25.00 PLN (has Pyszne Pay)
- Bob: 20.00 PLN (no Pyszne Pay)
- Delivery fee: 6.00 PLN
- Service fee: 4.00 PLN

**Individual costs**:
- Alice: (25.00 - 25.00) + (6.00 + 4.00) / 2 = 0.00 + 5.00 = **5.00 PLN**
- Bob: (20.00 - 0) + (6.00 + 4.00) / 2 = 20.00 + 5.00 = **25.00 PLN**

**Total order cost**: (25.00 + 20.00 - 25.00) + (6.00 + 4.00) = 20.00 + 10.00 = **30.00 PLN**

## Project Structure

```
src/
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── IndividualCalculator.tsx # Individual calculator component
│   ├── GroupCalculator.tsx      # Group calculator component
│   └── PyszneCalculator.tsx     # Main component with tabs
├── layouts/
│   └── Layout.astro             # Page layout
├── pages/
│   ├── index.astro              # Main application page
│   └── test.astro               # Test page for calculator logic
├── styles/
│   └── global.css               # Global styles
└── utils/
    └── calculator.ts            # Calculator logic and utilities
```

## Testing

Visit `/test` to see automated tests of the calculator logic with various scenarios.

## Building for Production

```bash
npm run build
```

The built application will be available in the `dist/` folder.

## License

MIT License
