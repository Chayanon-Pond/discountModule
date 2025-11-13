import { DiscountModule } from './discountModule.js';
import fs from 'fs';
import path from 'path';

console.log('='.repeat(80));
console.log('DISCOUNT MODULE DEMO');
console.log('='.repeat(80));

function loadJSON(filename) {
  const filePath = path.join(process.cwd(), 'examples', filename);
  const data = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(data);
}

function formatCurrency(amount) {
  return `${amount.toFixed(2)} THB`;
}

function displayResult(title, result, items, campaigns, options = {}) {
  console.log('\n' + '-'.repeat(80));
  console.log(` ${title}`);
  console.log('-'.repeat(80));
  
  // Display cart items
  console.log('\n Shopping Cart:');
  items.forEach(item => {
    const itemTotal = item.price * item.quantity;
    const categoryInfo = item.category ? ` [${item.category}]` : '';
    console.log(`   - ${item.name || 'Item'}${categoryInfo}: ${item.quantity} × ${formatCurrency(item.price)} = ${formatCurrency(itemTotal)}`);
  });
  
  // Display campaigns
  console.log('\n Applied Campaigns:');
  campaigns.forEach((campaign, index) => {
    console.log(`   ${index + 1}. ${campaign.type} (${campaign.category})`);
    if (campaign.description) {
      console.log(`      ➜ ${campaign.description}`);
    }
  });
  
  // Display customer points if provided
  if (options.customerPoints !== undefined) {
    console.log(`\n Customer Points: ${options.customerPoints}`);
  }
  
  console.log('\n Calculation Result:');
  if (result.success) {
    console.log(`   Initial Total:  ${formatCurrency(result.initialTotal)}`);
    
    if (result.breakdown && result.breakdown.length > 0) {
      console.log('\n   Discount Breakdown:');
      result.breakdown.forEach((step, index) => {
        console.log(`   ${index + 1}. ${step.campaign}`);
        console.log(`      Before: ${formatCurrency(step.priceBeforeDiscount)}`);
        console.log(`      Discount: -${formatCurrency(step.discount)}`);
        console.log(`      After: ${formatCurrency(step.priceAfterDiscount)}`);
        console.log(`      Details: ${step.details}`);
      });
    }
    
    console.log(`\n   Total Discount: -${formatCurrency(result.totalDiscount)}`);
    console.log(`    FINAL PRICE:  ${formatCurrency(result.finalPrice)}`);
  } else {
    console.log(`    ERROR: ${result.error}`);
  }
}

function runAllExamples() {
  // Example 1: Fixed Amount Discount
  try {
    const ex1 = loadJSON('example1-fixedAmount.json');
    const result1 = DiscountModule.calculateFinalPrice(ex1.items, ex1.campaigns);
    displayResult('Example 1: Fixed Amount Discount (50 THB off)', result1, ex1.items, ex1.campaigns);
  } catch (error) {
    console.log(`\n Example 1 failed: ${error.message}`);
  }

  // Example 2: Percentage Discount
  try {
    const ex2 = loadJSON('example2-percentage.json');
    const result2 = DiscountModule.calculateFinalPrice(ex2.items, ex2.campaigns);
    displayResult('Example 2: Percentage Discount (10% off)', result2, ex2.items, ex2.campaigns);
  } catch (error) {
    console.log(`\n Example 2 failed: ${error.message}`);
  }

  // Example 3: Category Discount
  try {
    const ex3 = loadJSON('example3-categoryDiscount.json');
    const result3 = DiscountModule.calculateFinalPrice(ex3.items, ex3.campaigns);
    displayResult('Example 3: Category Discount (15% off Clothing)', result3, ex3.items, ex3.campaigns);
  } catch (error) {
    console.log(`\n Example 3 failed: ${error.message}`);
  }

  // Example 4: Points Discount
  try {
    const ex4 = loadJSON('example4-points.json');
    const result4 = DiscountModule.calculateFinalPrice(ex4.items, ex4.campaigns, ex4.options);
    displayResult('Example 4: Discount by Points', result4, ex4.items, ex4.campaigns, ex4.options);
  } catch (error) {
    console.log(`\n Example 4 failed: ${error.message}`);
  }

  // Example 5: Special Seasonal Campaign
  try {
    const ex5 = loadJSON('example5-seasonal.json');
    const result5 = DiscountModule.calculateFinalPrice(ex5.items, ex5.campaigns);
    displayResult('Example 5: Special Seasonal Campaign (40 THB per 300 THB)', result5, ex5.items, ex5.campaigns);
  } catch (error) {
    console.log(`\n Example 5 failed: ${error.message}`);
  }

  // Example 6: Multiple Campaigns
  try {
    const ex6 = loadJSON('example6-multiple.json');
    const result6 = DiscountModule.calculateFinalPrice(ex6.items, ex6.campaigns);
    displayResult('Example 6: Multiple Campaigns (All Categories)', result6, ex6.items, ex6.campaigns);
  } catch (error) {
    console.log(`\n Example 6 failed: ${error.message}`);
  }
}


function demonstrateErrorHandling() {
  console.log('\n\n' + '='.repeat(80));
  console.log('ERROR HANDLING DEMONSTRATIONS');
  console.log('='.repeat(80));

  // Invalid items
  console.log('\n Test 1: Invalid items (not an array)');
  const result1 = DiscountModule.calculateFinalPrice({}, []);
  console.log(`   Result: ${result1.success ? 'Success' : 'Failed'}`);
  console.log(`   Error: ${result1.error}`);

  // Invalid quantity
  console.log('\n Test 2: Invalid quantity (negative)');
  const result2 = DiscountModule.calculateFinalPrice(
    [{ price: 100, quantity: -1 }],
    []
  );
  console.log(`   Result: ${result2.success ? 'Success' : 'Failed'}`);
  console.log(`   Error: ${result2.error}`);

  // Invalid campaign category
  console.log('\n Test 3: Invalid campaign category');
  const result3 = DiscountModule.calculateFinalPrice(
    [{ price: 100, quantity: 1 }],
    [{ type: 'Fixed amount', category: 'InvalidCategory', amount: 50 }]
  );
  console.log(`   Result: ${result3.success ? 'Success' : 'Failed'}`);
  console.log(`   Error: ${result3.error}`);

  // Missing required parameters
  console.log('\n Test 4: Missing required parameters');
  const result4 = DiscountModule.calculateFinalPrice(
    [{ price: 100, quantity: 1 }],
    [{ type: 'Percentage discount', category: 'Coupon' }] 
  );
  console.log(`   Result: ${result4.success ? 'Success' : 'Failed'}`);
  console.log(`   Error: ${result4.error}`);
}

/**
 * Interactive example with custom data
 */
function customExample() {
  console.log('\n\n' + '='.repeat(80));
  console.log('CUSTOM EXAMPLE: Premium Shopping Cart');
  console.log('='.repeat(80));

  const items = [
    { name: 'Premium T-Shirt', price: 500, quantity: 2, category: 'Clothing' },
    { name: 'Designer Jeans', price: 1200, quantity: 1, category: 'Clothing' },
    { name: 'Leather Wallet', price: 800, quantity: 1, category: 'Accessories' },
    { name: 'Sunglasses', price: 600, quantity: 1, category: 'Accessories' }
  ];

  const campaigns = [
    { type: 'Percentage discount', category: 'Coupon', percentage: 20 },
    { type: 'Percentage discount by item category', category: 'On Top', discountPercentage: 15, itemCategory: 'Clothing' },
    { type: 'Special campaigns', category: 'Seasonal', everyX: 500, discountY: 50 }
  ];

  const options = { customerPoints: 0 };

  const result = DiscountModule.calculateFinalPrice(items, campaigns, options);
  displayResult('Premium Shopping Cart with Stacked Discounts', result, items, campaigns, options);

  console.log('\n Calculation Steps:');
  console.log('   1. Coupon (20% off): 3600 → 2880 THB');
  console.log('   2. On Top (15% off Clothing): Clothing proportion × 15%');
  console.log('   3. Seasonal (50 THB per 500 THB): Applied to final amount');
}

// Run all demonstrations
runAllExamples();
demonstrateErrorHandling();
customExample();

console.log('\n' + '='.repeat(80));
console.log('Demo completed successfully! ✓');
console.log('='.repeat(80) + '\n');

