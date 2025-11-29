# **App Name**: Stock Loan Calculator

## Core Features:

- Initial Valuation Input: Allows users to input stock price, pledged shares, loan amount, annual interest rate, and bank maintenance ratio for initial valuation calculation.
- Initial Valuation Calculation: Calculates and displays: Total pledged stock value (stock price * pledged shares * 1000), maximum loan amount (total value * 60%), estimated monthly interest, maintenance ratio (pledged stock total value / loan amount + monthly interest rate * 12), and liquidation price ((loan amount + monthly interest rate * 12) * bank maintenance ratio / pledged shares / 1000).
- Revaluation Input: Enables users to input the number of shares sold and remaining shares for revaluation.
- Revaluation Calculation: Calculates and displays: Amount of sold stock (number of shares sold * stock price * 1000), new maintenance ratio ((pledged shares - number of shares sold) * stock price * 1000 / (loan amount - amount of sold stock)), and new liquidation price ((loan amount - amount of sold stock + monthly interest rate * 12) * bank maintenance ratio / remaining shares / 1000).
- Icon Display: Display clear icons for all functionality and input fields for a better user experience

## Style Guidelines:

- Primary color: Light purple (#7E57C2) for a modern and calming feel.
- Background color: Very light blue (#E3F2FD), providing a clean backdrop for content.
- Accent color: Dark blue (#3F51B5), to highlight interactive elements, and add depth to the design.
- Body and headline font: 'Inter' for a clean, modern, professional feel.
- Simple, professional icons to represent different input fields and values for increased comprehension.
- Divide sections using a clear separation to ensure that users can locate each parameter effectively.