import { NextResponse } from 'next/server';

interface FinMindStockData {
  date: string;
  stock_id: string;
  Trading_Volume: number;
  Trading_money: number;
  open: number;
  max: number;
  min: number;
  close: number;
  spread: number;
  Trading_turnover: number;
}

interface FinMindResponse {
  msg: string;
  status: number;
  data: FinMindStockData[];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const stockCode = searchParams.get('stockCode');

  if (!stockCode) {
    return NextResponse.json({ error: 'Stock code is required' }, { status: 400 });
  }

  // Get today's date and date from 7 days ago in YYYY-MM-DD format
  const today = new Date();
  const startDate = new Date();
  startDate.setDate(today.getDate() - 7);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  const formattedStartDate = formatDate(startDate);

  const url = new URL('https://api.finmindtrade.com/api/v4/data');
  url.searchParams.append('dataset', 'TaiwanStockPrice');
  url.searchParams.append('data_id', stockCode);
  url.searchParams.append('start_date', formattedStartDate);

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`FinMind API error for ${stockCode}:`, response.status, errorText);
      return NextResponse.json({ error: 'Failed to fetch data from FinMind', details: errorText }, { status: response.status });
    }

    const result: FinMindResponse = await response.json();

    if (result.status !== 200 || !result.data || result.data.length === 0) {
      console.warn(`FinMind: No data found for ${stockCode} since ${formattedStartDate}`);
      return NextResponse.json({ error: `Stock not found or no recent trading data available for ${stockCode}` }, { status: 404 });
    }

    // Sort data by date descending to get the most recent one
    const latestData = result.data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    
    // For now, we don't have the stock name from this API endpoint.
    // We will use the stock code as the name. The portfolio component can use its stored name.
    const stockName = stockCode;

    const finalResult = {
      code: latestData.stock_id,
      name: stockName,
      price: latestData.close, // current price (most recent close)
      previousClose: latestData.close, // previous close price
    };
    
    return NextResponse.json(finalResult);

  } catch (error) {
    console.error(`Error fetching from FinMind for ${stockCode}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: 'Failed to fetch stock data', details: errorMessage }, { status: 500 });
  }
}
