"use client";

import { useMemo, useState, type FC, type ReactNode, useEffect } from "react";
import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DollarSign,
  Percent,
  Package,
  Landmark,
  LineChart,
  CircleDollarSign,
  Gauge,
  TrendingDown,
  MinusSquare,
  Receipt,
  Box,
  GaugeCircle,
  AlertTriangle,
  Banknote,
  CalendarClock,
  Calculator,
  RefreshCw,
  PlusCircle,
  Trash2,
  Wallet,
  Search,
  TrendingUp,
} from "lucide-react";
import { IconInput } from "./icon-input";
import { cn } from "@/lib/utils";
import useStickyState from "@/hooks/use-sticky-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";


export interface StockPledge {
  id: string;
  name: string;
  price: number | "";
  shares: number | "";
  loanAmount: number | "";
  annualInterestRate: number | "";
}

export interface StockSale {
  id: string;
  name: string;
  price: number | "";
  shares: number | "";
}

interface PortfolioStock {
  id: string;
  name: string;
  code: string;
  price: number; // This will be the previous close price
  shares: number | "";
  loanAmount: number | "";
}

interface FetchedStock {
  code: string;
  name:string;
  price: number;
  previousClose: number;
}

interface ResultDisplayProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  unit?: string;
  isPrimary?: boolean;
  valueClassName?: string;
}

const formatCurrency = (value: number) => {
  if (isNaN(value) || !isFinite(value)) return "0";
  return new Intl.NumberFormat('zh-TW', { style: 'decimal', maximumFractionDigits: 0 }).format(value);
};

const formatNumber = (value: number, decimals = 2) => {
  if (isNaN(value) || !isFinite(value) || value < 0) return "0.00";
  return value.toFixed(decimals);
};

const getMaintenanceRatioColor = (ratio: number) => {
  if (isNaN(ratio) || !isFinite(ratio) || ratio <= 0) {
    return "text-accent"; 
  }
  if (ratio > 166) {
    return "text-green-500";
  } else if (ratio > 140) {
    return "text-yellow-500";
  } else {
    return "text-red-500";
  }
};


const ResultDisplay: FC<ResultDisplayProps> = ({ icon, label, value, unit, valueClassName }) => (
  <div className="flex flex-col justify-between rounded-lg bg-primary/10 p-4 shadow-sm">
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {icon}
      <span>{label}</span>
    </div>
    <p className={cn("mt-2 text-2xl font-bold text-accent", valueClassName)}>
      {value}
      {unit && <span className="ml-1.5 text-base font-normal text-muted-foreground">{unit}</span>}
    </p>
  </div>
);

interface InitialValuationCardProps {
  isClient: boolean;
  pledgedStocks: StockPledge[];
  setPledgedStocks: React.Dispatch<React.SetStateAction<StockPledge[]>>;
  bankMaintenanceRatio: number | "";
  setBankMaintenanceRatio: React.Dispatch<React.SetStateAction<number | "">>;
  calculations: {
    totalPledgedValue: number;
    totalLoanAmount: number;
    maxLoanAmount: number;
    totalMaintenanceRatio: number;
    liquidationPrice: number;
    monthlyInterestAmount: number;
    individualCalculations: { id: string; ratio: number; monthlyInterest: number; }[];
  };
}

const InitialValuationCard: FC<InitialValuationCardProps> = ({
  isClient,
  pledgedStocks,
  setPledgedStocks,
  bankMaintenanceRatio,
  setBankMaintenanceRatio,
  calculations,
}) => {
  const {
    totalPledgedValue,
    totalLoanAmount,
    maxLoanAmount,
    totalMaintenanceRatio,
    liquidationPrice,
    monthlyInterestAmount,
    individualCalculations,
  } = calculations;

  const handleStockChange = (id: string, field: keyof StockPledge, value: string | number | "") => {
    setPledgedStocks(pledgedStocks.map(stock => stock.id === id ? { ...stock, [field]: value } : stock));
  };

  const addStock = () => {
    setPledgedStocks([...pledgedStocks, { id: `stock-${Date.now()}`, name: `股票 #${pledgedStocks.length + 1}`, price: "", shares: "", loanAmount: "", annualInterestRate: 2.5 }]);
  };

  const removeStock = (id: string) => {
    if (pledgedStocks.length > 1) {
      setPledgedStocks(pledgedStocks.filter(stock => stock.id !== id));
    }
  };

  return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl text-foreground flex items-center gap-2">
            <Calculator size={24} className="text-blue-500" />
             股票質押計算機
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            {isClient && pledgedStocks.map((stock) => {
              const individualCalc = individualCalculations.find(r => r.id === stock.id) || { ratio: 0, monthlyInterest: 0 };
              const inputId = `stock-${stock.id}`;
              return (
                <div key={stock.id} className="grid grid-cols-1 gap-4 rounded-lg border bg-white/5 p-4 relative sm:grid-cols-2">
                  <div className="sm:col-span-2 flex items-center justify-between gap-2">
                     <Input 
                       value={stock.name}
                       onChange={(e) => handleStockChange(stock.id, "name", e.target.value)}
                       className="border-none text-base font-semibold text-foreground focus-visible:ring-1 focus-visible:ring-ring p-1 h-auto"
                     />
                     {isClient && pledgedStocks.length > 1 && (
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-100 hover:text-red-600 flex-shrink-0" onClick={() => removeStock(stock.id)}>
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </div>
                  <IconInput icon={<DollarSign size={18} className="text-green-500" />} label={`股價`} id={`price-${inputId}`} unit="NT$" value={stock.price} onChange={(e) => handleStockChange(stock.id, "price", e.target.valueAsNumber || "")} placeholder="例如: 150" />
                  <IconInput icon={<Package size={18} className="text-blue-500" />} label={`張數`} id={`shares-${inputId}`} unit="張" value={stock.shares} onChange={(e) => handleStockChange(stock.id, "shares", e.target.valueAsNumber || "")} placeholder="例如: 10" />
                  <IconInput icon={<Landmark size={18} className="text-purple-500" />} label="借款金額" id={`loanAmount-${inputId}`} unit="NT$" value={stock.loanAmount} onChange={(e) => handleStockChange(stock.id, "loanAmount", e.target.valueAsNumber || "")} placeholder="例如: 800000" />
                  <IconInput icon={<Banknote size={18} className="text-teal-500" />} label="借款年利率" id={`annualInterestRate-${inputId}`} unit="%" value={stock.annualInterestRate} onChange={(e) => handleStockChange(stock.id, "annualInterestRate", e.target.valueAsNumber || "")} placeholder="例如: 2.5" />
                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ResultDisplay icon={<Gauge size={20} className="text-lime-500" />} label="此筆維持率 (預估)" value={isClient ? formatNumber(individualCalc.ratio) : "0.00"} unit="%" valueClassName={isClient ? getMaintenanceRatioColor(individualCalc.ratio) : "text-accent"}/>
                    <ResultDisplay icon={<CalendarClock size={20} className="text-cyan-500" />} label="此筆每月利息" value={isClient ? formatCurrency(individualCalc.monthlyInterest) : "0"} unit="NT$" />
                  </div>
                </div>
              );
            })}
          </div>
           {isClient && (
            <Button variant="outline" onClick={addStock} className="mt-2">
                <PlusCircle size={16} className="mr-2" />
                新增一筆股票
            </Button>
           )}
          <Separator />
           <div className="grid grid-cols-1 gap-4 rounded-lg border bg-white/5 p-4">
              <IconInput icon={<Percent size={18} className="text-sky-500" />} label="維持率 (銀行要求)" id="bankMaintenanceRatio" unit="%" value={bankMaintenanceRatio} onChange={(e) => setBankMaintenanceRatio(e.target.valueAsNumber || "")} placeholder="例如: 130" />
          </div>
        </CardContent>
        <Separator className="my-6" />
        <CardHeader>
          <CardTitle className="text-xl text-foreground">整體計算結果</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ResultDisplay icon={<LineChart size={20} className="text-indigo-500" />} label="抵押股票總價值" value={isClient ? formatCurrency(totalPledgedValue) : "0"} unit="NT$" />
          <ResultDisplay icon={<CircleDollarSign size={20} className="text-green-500" />} label="最高可借金額 (60%)" value={isClient ? formatCurrency(maxLoanAmount) : "0"} unit="NT$" />
          <ResultDisplay icon={<Landmark size={20} className="text-purple-500" />} label="總借款金額" value={isClient ? formatCurrency(totalLoanAmount) : "0"} unit="NT$" />
          <ResultDisplay icon={<CalendarClock size={20} className="text-cyan-500" />} label="每月預估總利息" value={isClient ? formatCurrency(monthlyInterestAmount) : "0"} unit="NT$" />
          <ResultDisplay icon={<Gauge size={20} className="text-lime-500" />} label="銀行總維持率" value={isClient ? formatNumber(totalMaintenanceRatio) : "0.00"} unit="%" valueClassName={isClient ? getMaintenanceRatioColor(totalMaintenanceRatio) : "text-accent"}/>
          <ResultDisplay icon={<TrendingDown size={20} className="text-red-500" />} label="平均斷頭價" value={isClient ? formatNumber(liquidationPrice) : "0.00"} unit="NT$" valueClassName="text-red-500" />
        </CardContent>
      </Card>
  );
}

interface RevaluationCardProps {
  isClient: boolean;
  soldStocks: StockSale[];
  setSoldStocks: React.Dispatch<React.SetStateAction<StockSale[]>>;
  revaluationCalculations: {
    totalSoldStockAmount: number;
    remainingShares: number;
    newLoanAmount: number;
    newMaintenanceRatio: number;
    newLiquidationPrice: number;
  };
}

const RevaluationCard: FC<RevaluationCardProps> = ({
  isClient,
  soldStocks,
  setSoldStocks,
  revaluationCalculations
}) => {
  const {
    totalSoldStockAmount,
    remainingShares,
    newLoanAmount,
    newMaintenanceRatio,
    newLiquidationPrice,
  } = revaluationCalculations;

  const handleSaleChange = (id: string, field: keyof StockSale, value: string | number | "") => {
    setSoldStocks(soldStocks.map(sale => sale.id === id ? { ...sale, [field]: value } : sale));
  };

  const addSale = () => {
    setSoldStocks([...soldStocks, { id: `sale-${Date.now()}`, name: `賣出 #${soldStocks.length + 1}`, price: "", shares: "" }]);
  };

  const removeSale = (id: string) => {
    if (soldStocks.length > 1) {
      setSoldStocks(soldStocks.filter(sale => sale.id !== id));
    }
  };

  return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl text-foreground flex items-center gap-2">
            <RefreshCw size={22} className="text-orange-500" />
            提升維持率(賣股還款)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-6">
            {isClient && soldStocks.map((sale) => (
              <div key={sale.id} className="grid grid-cols-1 gap-4 rounded-lg border bg-white/5 p-4 relative sm:grid-cols-2">
                 <div className="sm:col-span-2 flex items-center justify-between gap-2">
                   <Input 
                      value={sale.name}
                      onChange={(e) => handleSaleChange(sale.id, "name", e.target.value)}
                      className="border-none text-base font-semibold text-foreground focus-visible:ring-1 focus-visible:ring-ring p-1 h-auto"
                   />
                  {isClient && soldStocks.length > 1 && (
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-100 hover:text-red-600 flex-shrink-0" onClick={() => removeSale(sale.id)}>
                      <Trash2 size={16} />
                    </Button>
                  )}
                </div>
                <IconInput icon={<DollarSign size={18} className="text-green-500" />} label={`賣出價格`} id={`sellingPrice-${sale.id}`} unit="NT$" value={sale.price} onChange={(e) => handleSaleChange(sale.id, "price", e.target.valueAsNumber || "")} placeholder="例如: 200" />
                <IconInput icon={<MinusSquare size={18} className="text-red-500" />} label={`賣出張數`} id={`sharesSold-${sale.id}`} unit="張" value={sale.shares} onChange={(e) => handleSaleChange(sale.id, "shares", e.target.valueAsNumber || "")} placeholder="例如: 2" />
              </div>
            ))}
          </div>
          {isClient && (
            <Button variant="outline" onClick={addSale} className="mt-2">
              <PlusCircle size={16} className="mr-2" />
              新增一筆賣出
            </Button>
          )}
        </CardContent>
        <Separator className="my-6" />
        <CardHeader>
          <CardTitle className="text-xl text-foreground">還款後計算結果</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ResultDisplay icon={<Receipt size={20} className="text-amber-500" />} label="賣出股票總價值 (還款額)" value={isClient ? formatCurrency(totalSoldStockAmount) : "0"} unit="NT$" />
          <ResultDisplay icon={<Box size={20} className="text-purple-500" />} label="剩餘股票總張數" value={isClient ? formatNumber(remainingShares, 0) : "0"} unit="張" />
           <ResultDisplay icon={<Landmark size={20} className="text-yellow-500" />} label="新的貸款餘額" value={isClient ? formatCurrency(newLoanAmount) : "0"} unit="NT$" />
          <ResultDisplay icon={<GaugeCircle size={20} className="text-teal-500" />} label="新的總維持率" value={isClient ? formatNumber(newMaintenanceRatio) : "0.00"} unit="%" valueClassName={isClient ? getMaintenanceRatioColor(newMaintenanceRatio) : "text-accent"} />
          <ResultDisplay icon={<AlertTriangle size={20} className="text-orange-500" />} label="新的平均斷頭價" value={isClient ? formatNumber(newLiquidationPrice) : "0.00"} unit="NT$" valueClassName="text-red-500" />
        </CardContent>
      </Card>
  )
}

async function fetchStockPrice(stockCode: string): Promise<FetchedStock | null> {
  try {
    const response = await fetch(`/api/twse?stockCode=${stockCode}`);
    if (!response.ok) {
       const errorData = await response.json().catch(() => null);
       console.error(`API error for ${stockCode}:`, response.status, errorData?.error);
       return null;
    }
    const data: FetchedStock = await response.json();
    if (data.price === undefined || data.previousClose === undefined) {
      console.error(`Invalid data for ${stockCode}:`, data);
      return null;
    }
    return data;
  } catch (error) {
    console.error(`Failed to fetch price for ${stockCode}`, error);
    return null;
  }
}

const MyPortfolioCard: FC<{isClient: boolean}> = ({ isClient }) => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [fetchedStock, setFetchedStock] = React.useState<FetchedStock | null>(
    null
  );
  const [portfolio, setPortfolio] = useStickyState<PortfolioStock[]>([], "myPortfolio_v2");
  const [lastUpdated, setLastUpdated] = useStickyState<string | null>(null, "portfolioLastUpdated");

  const updateAllPrices = React.useCallback(async (showToast = false) => {
    if (portfolio.length === 0) return;
    
    setIsRefreshing(true);
    let updatedCount = 0;
    let failedCount = 0;

    const updatedPortfolio = await Promise.all(
      portfolio.map(async (stock) => {
        const fetchedData = await fetchStockPrice(stock.code);
        if (fetchedData && fetchedData.previousClose !== stock.price) {
          updatedCount++;
          return { ...stock, price: fetchedData.previousClose };
        }
        if (!fetchedData) {
            failedCount++;
        }
        return stock;
      })
    );
    
    setPortfolio(updatedPortfolio);
    setIsRefreshing(false);
    
    if (showToast) {
       toast({
        title: "價格已更新",
        description: `成功更新 ${updatedCount} 支股票，${failedCount > 0 ? `${failedCount} 支失敗。` : '全部成功。'}`,
      });
    }

    if (failedCount === 0) {
      const today = new Date().toISOString().split('T')[0];
      setLastUpdated(today);
    }
  }, [portfolio, setPortfolio, toast, setLastUpdated]);

  React.useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    // Only auto-update if it hasn't been updated today
    if (lastUpdated !== today) {
      updateAllPrices(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount


  const handleSearch = async () => {
    if (!searchQuery) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請輸入股票代號。",
      });
      return;
    }
    setIsLoading(true);
    setFetchedStock(null);
    try {
      const data = await fetchStockPrice(searchQuery);
      if (!data) {
        throw new Error("找不到該股票或 API 錯誤");
      }
      setFetchedStock(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "搜尋失敗",
        description:
          error instanceof Error ? error.message : "發生未知的錯誤",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addStockToPortfolio = () => {
    if (!fetchedStock) return;

    if (portfolio.some(stock => stock.code === fetchedStock.code)) {
        toast({
            variant: "destructive",
            title: "錯誤",
            description: "這支股票已經在您的庫存中了。",
        });
        return;
    }

    const newStock: PortfolioStock = {
      id: `stock-${Date.now()}`,
      code: fetchedStock.code,
      name: fetchedStock.name,
      price: fetchedStock.previousClose,
      shares: "",
      loanAmount: "",
    };
    setPortfolio([...portfolio, newStock]);
    setFetchedStock(null);
    setSearchQuery("");
  };
  
  const handleStockChange = (id: string, field: keyof PortfolioStock, value: string | number) => {
    setPortfolio(portfolio.map(stock => stock.id === id ? { ...stock, [field]: value } : stock));
  };

  const removeStock = (id: string) => {
    setPortfolio(portfolio.filter(stock => stock.id !== id));
  };

  const totalMarketValue = React.useMemo(() => {
    return portfolio.reduce((acc, stock) => {
        const shares = Number(stock.shares) || 0;
        const price = Number(stock.price) || 0;
        return acc + (price * shares * 1000);
    }, 0);
  }, [portfolio]);

  const totalLoanAmount = React.useMemo(() => {
     return portfolio.reduce((acc, stock) => acc + (Number(stock.loanAmount) || 0), 0);
  }, [portfolio]);
  
  const overallMaintenanceRatio = totalLoanAmount > 0 ? (totalMarketValue / totalLoanAmount) * 100 : 0;


  return (
    <div className="flex flex-col gap-8">
      {/* --- Search Section --- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-foreground flex items-center gap-2">
            <Search size={24} className="text-blue-500" />
            搜尋台灣股票
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex w-full max-w-sm items-center space-x-2">
            <Input
              type="text"
              placeholder="輸入股票代號 (例如: 2330)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={isLoading}>
              {isLoading ? "搜尋中..." : "搜尋"}
            </Button>
          </div>

          {fetchedStock && (
            <div className="mt-4 p-4 border rounded-lg bg-primary/10 flex flex-col sm:flex-row justify-between items-center gap-4">
               <div>
                  <p className="text-xl font-bold text-foreground">{fetchedStock.name} ({fetchedStock.code})</p>
                  <p className="text-muted-foreground">前次收盤價: <span className="font-semibold text-foreground">{fetchedStock.previousClose}</span> NT$</p>
               </div>
              <Button onClick={addStockToPortfolio}>
                <PlusCircle size={16} className="mr-2" />
                新增至我的庫存
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* --- Portfolio Section --- */}
      <div>
        <div className="mb-4 flex justify-between items-center">
            <h2 className="text-2xl text-foreground flex items-center gap-2 font-bold">
                <Wallet size={24} className="text-green-500" />
                我的庫存列表
            </h2>
            <Button onClick={() => updateAllPrices(true)} disabled={isRefreshing} variant="outline" size="sm">
                <RefreshCw className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")} />
                {isRefreshing ? '更新中...' : '重新整理'}
            </Button>
        </div>
        <div className="flex flex-col gap-6">
            {isClient && portfolio.length > 0 ? (
                 portfolio.map((stock) => {
                    const marketValue = (Number(stock.price) || 0) * (Number(stock.shares) || 0) * 1000;
                    const maintenanceRatio = Number(stock.loanAmount) > 0 ? (marketValue / Number(stock.loanAmount)) * 100 : 0;
                    return (
                        <Card key={stock.id} className="border border-foreground/50 bg-card/80">
                           <CardHeader className="flex flex-row items-center justify-between pb-4">
                              <CardTitle className="text-lg text-foreground">{stock.name} ({stock.code})</CardTitle>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-100 hover:text-red-600 flex-shrink-0 -mt-2 -mr-2" onClick={() => removeStock(stock.id)}>
                                 <Trash2 size={16} />
                              </Button>
                           </CardHeader>
                           <CardContent className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
                               <div className="p-4 rounded-lg bg-primary/10">
                                 <div className="text-sm text-muted-foreground">前次收盤價</div>
                                 <div className="text-xl font-semibold text-foreground">{stock.price} <span className="text-sm font-normal">NT$</span></div>
                               </div>
                               <IconInput icon={<Package size={18} className="text-blue-500" />} label="持有張數" id={`shares-${stock.id}`} unit="張" value={stock.shares} onChange={(e) => handleStockChange(stock.id, "shares", e.target.valueAsNumber || "")} placeholder="例如: 10" />
                               <IconInput icon={<Landmark size={18} className="text-purple-500" />} label="借款金額" id={`loanAmount-${stock.id}`} unit="NT$" value={stock.loanAmount} onChange={(e) => handleStockChange(stock.id, "loanAmount", e.target.valueAsNumber || "")} placeholder="例如: 800000" />
                                <div className="flex flex-col justify-between rounded-lg bg-primary/10 p-4 shadow-sm">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><TrendingUp size={16} className="text-indigo-500" />個股市值</div>
                                    <p className="mt-2 text-xl font-bold text-accent">{formatCurrency(marketValue)} <span className="ml-1 text-sm font-normal text-muted-foreground">NT$</span></p>
                                </div>
                                <div className="flex flex-col justify-between rounded-lg bg-primary/10 p-4 shadow-sm">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Gauge size={16} className="text-lime-500" />個股維持率</div>
                                    <p className={cn("mt-2 text-xl font-bold", getMaintenanceRatioColor(maintenanceRatio))}>{maintenanceRatio.toFixed(2)} <span className="ml-1 text-sm font-normal text-muted-foreground">%</span></p>
                                </div>
                           </CardContent>
                        </Card>
                    )
                 })
            ) : (
                <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                    <p>您的庫存目前是空的。</p>
                    <p>請從上方搜尋股票並新增至您的庫存。</p>
                </div>
            )}
        </div>
      </div>

      {isClient && portfolio.length > 0 && (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl text-foreground">總覽</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                 <div className="flex flex-col justify-between rounded-lg bg-primary/10 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><TrendingUp size={16} className="text-indigo-500" />總市值</div>
                    <p className="mt-2 text-2xl font-bold text-accent">{formatCurrency(totalMarketValue)} <span className="ml-1.5 text-base font-normal text-muted-foreground">NT$</span></p>
                </div>
                 <div className="flex flex-col justify-between rounded-lg bg-primary/10 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Landmark size={16} className="text-purple-500" />總借款</div>
                    <p className="mt-2 text-2xl font-bold text-accent">{formatCurrency(totalLoanAmount)} <span className="ml-1.5 text-base font-normal text-muted-foreground">NT$</span></p>
                </div>
                <div className="flex flex-col justify-between rounded-lg bg-primary/10 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Gauge size={16} className="text-lime-500" />總維持率</div>
                    <p className={cn("mt-2 text-2xl font-bold", getMaintenanceRatioColor(overallMaintenanceRatio))}>{overallMaintenanceRatio.toFixed(2)} <span className="ml-1.5 text-base font-normal text-muted-foreground">%</span></p>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}


export default function StockLoanCalculator() {
  const [isClient, setIsClient] = useState(false);
  
  const [pledgedStocks, setPledgedStocks] = useStickyState<StockPledge[]>([], "pledgedStocks_v3");
  const [bankMaintenanceRatio, setBankMaintenanceRatio] = useStickyState<number | "">(130, "bankMaintenanceRatio_v2");
  const [soldStocks, setSoldStocks] = useStickyState<StockSale[]>([], "soldStocks_v2");
  
  const numberBankMaintenanceRatio = Number(bankMaintenanceRatio) || 130;

  useEffect(() => {
    setIsClient(true);
    if (pledgedStocks.length === 0) {
      setPledgedStocks([{ id: `stock-${Date.now()}`, name: "股票 #1", price: "", shares: "", loanAmount: "", annualInterestRate: 2.5 }]);
    }
     if (soldStocks.length === 0) {
      setSoldStocks([{ id: `sale-${Date.now()}`, name: "賣出 #1", price: "", shares: "" }]);
    }
  }, [pledgedStocks.length, setPledgedStocks, soldStocks.length, setSoldStocks]);

  const initialCalculations = useMemo(() => {
    const validPledgedStocks = pledgedStocks.filter(s => Number(s.price) > 0 && Number(s.shares) > 0);
    
    const totalPledgedValue = validPledgedStocks.reduce((acc, stock) => acc + (Number(stock.price) * Number(stock.shares) * 1000), 0);
    const totalLoanAmount = pledgedStocks.reduce((acc, stock) => acc + Number(stock.loanAmount), 0);
    const maxLoanAmount = totalPledgedValue * 0.6;
    const totalMaintenanceRatio = totalLoanAmount > 0 ? (totalPledgedValue / totalLoanAmount) * 100 : 0;
    
    const totalPledgedShares = validPledgedStocks.reduce((acc, stock) => acc + Number(stock.shares), 0);
    const totalAnnualInterest = pledgedStocks.reduce((acc, stock) => acc + (Number(stock.loanAmount) * (Number(stock.annualInterestRate) / 100)), 0);
    const monthlyInterestAmount = totalAnnualInterest / 12;

    const liquidationTriggerValue = totalLoanAmount * (numberBankMaintenanceRatio / 100);
    const liquidationPrice = (totalPledgedShares > 0) ? (liquidationTriggerValue / totalPledgedShares / 1000) : 0;
    
    const individualCalculations = pledgedStocks.map(stock => {
      const stockValue = Number(stock.price) * Number(stock.shares) * 1000;
      const loanAmount = Number(stock.loanAmount);
      const ratio = loanAmount > 0 ? (stockValue / loanAmount) * 100 : 0;
      const monthlyInterest = (loanAmount * (Number(stock.annualInterestRate) / 100)) / 12;
      return { id: stock.id, ratio, monthlyInterest };
    });

    return { totalPledgedValue, totalLoanAmount, maxLoanAmount, totalMaintenanceRatio, liquidationPrice, monthlyInterestAmount, individualCalculations, totalPledgedShares, totalAnnualInterest };
  }, [pledgedStocks, numberBankMaintenanceRatio]);


  const revaluationCalculations = useMemo(() => {
    const { totalPledgedValue, totalPledgedShares, totalLoanAmount, totalAnnualInterest } = initialCalculations;
    const validSales = soldStocks.filter(s => Number(s.price) > 0 && Number(s.shares) > 0);

    const totalSoldStockAmount = validSales.reduce((acc, sale) => acc + (Number(sale.price) * Number(sale.shares) * 1000), 0);
    const totalSharesSold = validSales.reduce((acc, sale) => acc + Number(sale.shares), 0);

    const newLoanAmount = Math.max(0, totalLoanAmount - totalSoldStockAmount);
    const remainingShares = totalPledgedShares - totalSharesSold;
    
    let newPledgedValue = 0;
    if (totalPledgedValue > 0 && totalPledgedShares > 0) {
        const avgPricePerShare = totalPledgedValue / totalPledgedShares / 1000;
        const valueOfSoldShares = totalSharesSold * avgPricePerShare * 1000;
        newPledgedValue = totalPledgedValue - valueOfSoldShares;
    }
    
    newPledgedValue = newPledgedValue > 0 ? newPledgedValue : 0;
    
    const newMaintenanceRatio = newLoanAmount > 0 && newPledgedValue > 0 ? (newPledgedValue / newLoanAmount) * 100 : 0;
    
    const newAnnualInterest = totalLoanAmount > 0 ? totalAnnualInterest * (newLoanAmount / totalLoanAmount) : 0;
    const newLiquidationTriggerValue = newLoanAmount * (numberBankMaintenanceRatio / 100);
    const newLiquidationPrice = (remainingShares > 0) ? (newLiquidationTriggerValue / remainingShares / 1000) : 0;

    return { totalSoldStockAmount, totalSharesSold, newLoanAmount, remainingShares, newPledgedValue, newMaintenanceRatio, newLiquidationPrice };
  }, [soldStocks, initialCalculations, numberBankMaintenanceRatio]);

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-96">
        <p>讀取中...</p>
      </div>
    );
  }

  return (
    <Tabs defaultValue="calculator" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="calculator">股票質押計算機</TabsTrigger>
          <TabsTrigger value="re-evaluation">提升維持率</TabsTrigger>
          <TabsTrigger value="portfolio">我的庫存</TabsTrigger>
        </TabsList>
        <TabsContent value="calculator" className="mt-4">
          <InitialValuationCard 
            isClient={isClient}
            pledgedStocks={pledgedStocks}
            setPledgedStocks={setPledgedStocks}
            bankMaintenanceRatio={bankMaintenanceRatio}
            setBankMaintenanceRatio={setBankMaintenanceRatio}
            calculations={initialCalculations}
          />
        </TabsContent>
        <TabsContent value="re-evaluation" className="mt-4">
           <RevaluationCard
            isClient={isClient}
            soldStocks={soldStocks}
            setSoldStocks={setSoldStocks}
            revaluationCalculations={revaluationCalculations}
          />
        </TabsContent>
        <TabsContent value="portfolio" className="mt-4">
           <MyPortfolioCard isClient={isClient} />
        </TabsContent>
      </Tabs>
  );
}
