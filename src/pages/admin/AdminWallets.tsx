import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Search, Plus, Minus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const AdminWallets = () => {
  const [wallets, setWallets] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedWallet, setSelectedWallet] = useState<any>(null);
  const [adjustAmount, setAdjustAmount] = useState("");

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    const { data, error } = await supabase
      .from('wallets')
      .select(`
        *,
        profiles:user_id (full_name)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error("Failed to fetch wallets");
      console.error(error);
    } else {
      setWallets(data || []);
    }
    setLoading(false);
  };

  const adjustBalance = async (walletId: string, amount: number, type: 'add' | 'subtract') => {
    const wallet = wallets.find(w => w.id === walletId);
    if (!wallet) return;

    const newBalance = type === 'add' 
      ? parseFloat(wallet.balance) + amount 
      : parseFloat(wallet.balance) - amount;

    if (newBalance < 0) {
      toast.error("Balance cannot be negative");
      return;
    }

    const { error } = await supabase
      .from('wallets')
      .update({ balance: newBalance })
      .eq('id', walletId);

    if (error) {
      toast.error("Failed to adjust balance");
    } else {
      toast.success(`Balance ${type === 'add' ? 'added' : 'subtracted'} successfully`);
      fetchWallets();
      setSelectedWallet(null);
      setAdjustAmount("");
    }
  };

  const filteredWallets = wallets.filter(wallet =>
    wallet.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    wallet.coin_symbol?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Wallet Management</h1>
          <p className="text-muted-foreground">View and manage user wallets</p>
        </div>

        <Card className="glass p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                placeholder="Search by user or coin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </Card>

        <Card className="glass p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Coin</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">Loading...</TableCell>
                </TableRow>
              ) : filteredWallets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">No wallets found</TableCell>
                </TableRow>
              ) : (
                filteredWallets.map((wallet) => (
                  <TableRow key={wallet.id}>
                    <TableCell>{wallet.profiles?.full_name || 'Unknown'}</TableCell>
                    <TableCell className="font-bold">{wallet.coin_symbol}</TableCell>
                    <TableCell>{parseFloat(wallet.balance).toFixed(8)}</TableCell>
                    <TableCell className="font-mono text-sm">{wallet.address || 'N/A'}</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedWallet(wallet)}>
                            Adjust Balance
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Adjust Wallet Balance</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Current Balance</Label>
                              <p className="text-2xl font-bold">{parseFloat(wallet.balance).toFixed(8)} {wallet.coin_symbol}</p>
                            </div>
                            <div>
                              <Label>Amount</Label>
                              <Input
                                type="number"
                                step="0.00000001"
                                placeholder="0.00000000"
                                value={adjustAmount}
                                onChange={(e) => setAdjustAmount(e.target.value)}
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button
                                className="flex-1"
                                onClick={() => {
                                  const amount = parseFloat(adjustAmount);
                                  if (!isNaN(amount) && amount > 0) {
                                    adjustBalance(wallet.id, amount, 'add');
                                  }
                                }}
                              >
                                <Plus size={16} className="mr-2" /> Add
                              </Button>
                              <Button
                                variant="destructive"
                                className="flex-1"
                                onClick={() => {
                                  const amount = parseFloat(adjustAmount);
                                  if (!isNaN(amount) && amount > 0) {
                                    adjustBalance(wallet.id, amount, 'subtract');
                                  }
                                }}
                              >
                                <Minus size={16} className="mr-2" /> Subtract
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default AdminWallets;
