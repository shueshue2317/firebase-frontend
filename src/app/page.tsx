import StockLoanCalculator from '@/components/stock-loan-calculator';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-7xl">
        <StockLoanCalculator />
      </div>
    </main>
  );
}
