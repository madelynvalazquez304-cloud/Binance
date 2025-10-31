import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownLeft, Plus, TrendingUp, Wallet, Users, Gift, FileText, TrendingDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

// TradingView Widget Component
const TradingViewWidget = () => {
  useEffect(() => {
    if (!document.getElementById('tradingview-widget-script')) {
      const script = document.createElement('script');
      script.id = 'tradingview-widget-script';
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js';
      script.type = 'text/javascript';
      script.async = true;
      script.innerHTML = JSON.stringify({
        "symbols": [
          ["Bitcoin", "BINANCE:BTCUSDT|12M"],
          ["Ethereum", "BINANCE:ETHUSDT|12M"],
          ["Tether", "BINANCE:USDTUSDT|12M"]
        ],
        "chartOnly": false,
        "width": "100%",
        "height": "400",
        "locale": "en",
        "colorTheme": "dark",
        "autosize": true,
        "showVolume": false,
        "hideDateRanges": false,
        "scalePosition": "right",
        "scaleMode": "Normal",
        "fontFamily": "-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif",
        "fontSize": "10",
        "noTimeScale": false,
        "valuesTracking": "1",
        "changeMode": "price-and-percent",
        "chartType": "area",
        "maLineColor": "#2962FF",
        "maLineWidth": 1,
        "maLength": 9,
        "backgroundColor": "transparent",
        "lineWidth": 2,
        "lineType": 0,
        "dateRanges": [
          "1d|1",
          "1w|15",
          "1m|60",
          "3m|240",
          "12m|1D",
          "60m|1W",
          "all|1M"
        ]
      });
      const container = document.getElementById('tradingview-widget-container');
      if (container) {
        container.appendChild(script);
      }
    }
  }, []);

  return <div id="tradingview-widget-container" style={{ height: '400px' }}></div>;
};

interface CryptoPrice {
  id: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
  sparkline_in_7d: {
    price: number[];
  };
}

const Dashboard = () => {
  const [wallets, setWallets] = useState<any[]>([]);
  const [prices, setPrices] = useState<CryptoPrice[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchWallets();
      fetchPrices();
      const interval = setInterval(fetchPrices, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchWallets = async () => {
    const { data } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user!.id);
    
    if (data) {
      setWallets(data);
      const total = data.reduce((sum: number, w: any) => sum + parseFloat(w.balance || '0'), 0);
      setTotalBalance(total * 1000);
    }
  };

  const fetchPrices = async () => {
    try {
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,tether,solana,binancecoin&order=market_cap_desc&per_page=5&page=1&sparkline=true'
      );
      const data = await response.json();
      setPrices(data);
    } catch (error) {
      console.error('Error fetching prices:', error);
    }
  };

  const getCoinIcon = (symbol: string) => {
    const baseUrl = 'https://assets.coingecko.com/coins/images';
    const icons: { [key: string]: string } = {
      'BTC': `${baseUrl}/1/large/bitcoin.png`,
      'ETH': `${baseUrl}/279/large/ethereum.png`,
      'USDT': `${baseUrl}/325/large/tether.png`,
      'SOL': `${baseUrl}/4128/large/solana.png`,
      'BNB': `${baseUrl}/825/large/bnb-icon2_2x.png`
    };
    return icons[symbol.toUpperCase()] || '';
  };

  const LineChartIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>;

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-foreground">Welcome back!</h1>
          <p className="text-muted-foreground">Manage your crypto portfolio and investments</p>
        </div>

        {/* Balance Card */}
        <div className="glass rounded-3xl p-8 mb-8 relative overflow-hidden border border-border/50">
          <div className="absolute inset-0 bg-gradient-primary opacity-10"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Wallet className="w-4 h-4" />
              Total Balance
            </div>
            <div className="text-5xl font-bold mb-6 text-foreground">${totalBalance.toFixed(2)}</div>
            <div className="flex items-center gap-2 text-success mb-8">
              <TrendingUp className="w-5 h-5" />
              <span className="font-semibold">Portfolio value</span>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link to="/wallets">
                <Button className="bg-gradient-primary hover:opacity-90 glow-primary text-white">
                  <Plus className="mr-2 w-4 h-4" />
                  Deposit
                </Button>
              </Link>
              <Link to="/withdraw">
                <Button variant="outline" className="border-border hover:bg-secondary text-foreground">
                  <ArrowUpRight className="mr-2 w-4 h-4" />
                  Withdraw
                </Button>
              </Link>
              <Link to="/wallets">
                <Button variant="outline" className="border-border hover:bg-secondary text-foreground">
                  <ArrowDownLeft className="mr-2 w-4 h-4" />
                  Receive
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* TradingView Chart */}
        <div className="mb-8">
          <Card className="glass border border-border/50 overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Market Overview</h2>
              <TradingViewWidget />
            </div>
          </Card>
        </div>

        {/* Live Market Prices */}
        <div className="mb-8">
          <Card className="glass border border-border/50">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Live Market Prices</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                {prices.map((coin) => {
                  return (
                    <div key={coin.id} className="p-4 rounded-xl border border-border/50 hover:border-primary/50 transition-all bg-card/30">
                      <div className="flex items-center gap-2 mb-3">
                        {getCoinIcon(coin.symbol) && <img src={getCoinIcon(coin.symbol)} alt={coin.symbol} className="w-5 h-5" />}
                        <div className="font-bold text-foreground">{coin.symbol.toUpperCase()}</div>
                        <div className={`flex items-center gap-1 text-xs ${coin.price_change_percentage_24h >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {coin.price_change_percentage_24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                        </div>
                      </div>
                      <div className="text-xl font-bold mb-3 text-foreground">
                        ${coin.current_price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* Assets Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {wallets.map((wallet) => (
            <Card key={wallet.id} className="glass rounded-2xl p-6 hover:shadow-lg transition-all duration-300 border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm text-muted-foreground">{wallet.coin_symbol}</div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{wallet.coin_symbol}</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-primary opacity-20"></div>
              </div>
              <div className="text-2xl font-bold mb-1 text-foreground">{parseFloat(wallet.balance).toFixed(8)}</div>
              <div className="text-muted-foreground text-sm">≈ ${(parseFloat(wallet.balance) * 30000).toFixed(2)}</div>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: "P2P Trading", desc: "Buy & Sell Direct", icon: <Users />, link: "/p2p" },
            { title: "Investments", desc: "Earn Passive Income", icon: <LineChartIcon />, link: "/investments" },
            { title: "Gift Cards", desc: "Sell for USDT", icon: <Gift />, link: "/gift-cards" },
            { title: "KYC Verification", desc: "Verify Identity", icon: <FileText />, link: "/kyc" },
            { title: "Withdraw", desc: "Withdraw Funds", icon: <ArrowUpRight />, link: "/withdraw" },
            { title: "Wallets", desc: "Manage Assets", icon: <Wallet />, link: "/wallets" }
          ].map((action, i) => (
            <Link key={i} to={action.link}>
              <Card className="glass rounded-2xl p-6 hover:shadow-lg transition-all duration-300 cursor-pointer group border border-border/50">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-primary-foreground">
                  {action.icon}
                </div>
                <h3 className="font-bold text-lg mb-1 text-foreground">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
