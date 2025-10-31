import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownLeft, Copy, QrCode } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const Wallets = () => {
  const [wallets, setWallets] = useState<any[]>([]);
  const [depositAddresses, setDepositAddresses] = useState<any[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchWallets();
      fetchDepositAddresses();
    }
  }, [user]);

  const fetchWallets = async () => {
    const { data } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user!.id);
    if (data) setWallets(data);
  };

  const fetchDepositAddresses = async () => {
    const { data } = await supabase
      .from('deposit_addresses')
      .select('*')
      .eq('is_active', true);
    if (data) setDepositAddresses(data);
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    toast.success("Address copied to clipboard!");
  };

  const scrollToDeposit = () => {
    const depositSection = document.getElementById('deposit-addresses');
    if (depositSection) {
      depositSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <h1 className="text-4xl font-bold mb-8 text-foreground">My Wallets</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {wallets.map((wallet) => (
            <Card key={wallet.id} className="glass p-6 hover:shadow-glow transition-all">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm text-muted-foreground">Balance</div>
                  <div className="text-2xl font-bold gradient-text">{wallet.coin_symbol}</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-primary opacity-20"></div>
              </div>
              <div className="text-3xl font-bold mb-6">{parseFloat(wallet.balance).toFixed(8)}</div>
              <div className="flex gap-3">
                <Button size="sm" className="flex-1 bg-gradient-primary hover:opacity-90" onClick={scrollToDeposit}>
                  <ArrowDownLeft className="mr-2 w-4 h-4" />
                  Deposit
                </Button>
                <Button size="sm" variant="outline" className="flex-1 border-border hover:bg-secondary">
                  <ArrowUpRight className="mr-2 w-4 h-4" />
                  Withdraw
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div id="deposit-addresses" className="mb-6">
          <h2 className="text-2xl font-bold mb-2 text-foreground">Deposit Addresses</h2>
          <p className="text-sm text-muted-foreground mb-6">Copy the exact address to deposit your crypto</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {depositAddresses.map((addr) => (
            <Card key={addr.id} className="glass p-6 border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-foreground">{addr.coin_symbol}</h3>
                <QrCode className="w-6 h-6 text-primary" />
              </div>
              <div className="bg-secondary/50 rounded-lg p-4 mb-4 border border-border/50">
                <div className="text-sm text-muted-foreground mb-2">Deposit Address</div>
                <div className="font-mono text-sm break-all text-foreground">{addr.address}</div>
              </div>
              <Button 
                variant="outline" 
                className="w-full border-border hover:bg-secondary"
                onClick={() => copyAddress(addr.address)}
              >
                <Copy className="mr-2 w-4 h-4" />
                Copy Address
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wallets;
