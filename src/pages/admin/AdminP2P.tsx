import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const AdminP2P = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const { user } = useAuth();
  const [newOffer, setNewOffer] = useState({
    coin_symbol: '',
    offer_type: 'sell',
    price_per_coin: '',
    min_amount: '',
    max_amount: '',
    payment_method_id: ''
  });

  useEffect(() => {
    fetchData();
    fetchPaymentMethods();
  }, []);

  const fetchData = async () => {
    const [offersRes, tradesRes] = await Promise.all([
      supabase.from('p2p_offers').select('*, profiles:created_by (full_name), payment_methods:payment_method_id(name)'),
      supabase.from('p2p_trades').select(`
        *,
        buyer:buyer_id (full_name),
        seller:seller_id (full_name)
      `).order('created_at', { ascending: false })
    ]);

    if (offersRes.error) toast.error("Failed to fetch offers");
    if (tradesRes.error) toast.error("Failed to fetch trades");

    setOffers(offersRes.data || []);
    setTrades(tradesRes.data || []);
    setLoading(false);
  };

  const fetchPaymentMethods = async () => {
    const { data } = await supabase.from('payment_methods').select('*');
    if (data) setPaymentMethods(data);
  };

  const updateOfferStatus = async (offerId: string, status: string) => {
    const { error } = await supabase
      .from('p2p_offers')
      .update({ status })
      .eq('id', offerId);

    if (error) {
      toast.error("Failed to update offer");
    } else {
      toast.success("Offer updated successfully");
      fetchData();
    }
  };

  const updateTradeStatus = async (tradeId: string, status: string) => {
    const { error } = await supabase
      .from('p2p_trades')
      .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
      .eq('id', tradeId);

    if (error) {
      toast.error("Failed to update trade");
    } else {
      toast.success("Trade updated successfully");
      fetchData();
    }
  };

  const createOffer = async () => {
    if (!newOffer.coin_symbol || !newOffer.price_per_coin || !newOffer.min_amount || !newOffer.max_amount || !newOffer.payment_method_id) {
      toast.error("Please fill in all fields");
      return;
    }

    const { error } = await supabase.from('p2p_offers').insert([{
      ...newOffer,
      created_by: user!.id,
      status: 'active'
    }]);

    if (error) {
      toast.error("Failed to create offer");
    } else {
      toast.success("Offer created successfully");
      setNewOffer({
        coin_symbol: '',
        offer_type: 'sell',
        price_per_coin: '',
        min_amount: '',
        max_amount: '',
        payment_method_id: ''
      });
      fetchData();
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      active: "default",
      pending: "secondary",
      completed: "default",
      cancelled: "destructive",
      disputed: "destructive"
    };
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
  };

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-foreground">P2P Management</h1>
            <p className="text-muted-foreground">Manage P2P offers and trades</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary hover:opacity-90">
                <Plus className="mr-2 w-4 h-4" />
                Create Offer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-foreground">Create New P2P Offer</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-foreground">Coin Symbol</Label>
                    <Input
                      value={newOffer.coin_symbol}
                      onChange={(e) => setNewOffer({ ...newOffer, coin_symbol: e.target.value })}
                      placeholder="BTC"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Offer Type</Label>
                    <Select value={newOffer.offer_type} onValueChange={(value) => setNewOffer({ ...newOffer, offer_type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="buy">Buy</SelectItem>
                        <SelectItem value="sell">Sell</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-foreground">Price Per Coin (USD)</Label>
                  <Input
                    type="number"
                    value={newOffer.price_per_coin}
                    onChange={(e) => setNewOffer({ ...newOffer, price_per_coin: e.target.value })}
                    placeholder="50000"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-foreground">Min Amount</Label>
                    <Input
                      type="number"
                      value={newOffer.min_amount}
                      onChange={(e) => setNewOffer({ ...newOffer, min_amount: e.target.value })}
                      placeholder="10"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Max Amount</Label>
                    <Input
                      type="number"
                      value={newOffer.max_amount}
                      onChange={(e) => setNewOffer({ ...newOffer, max_amount: e.target.value })}
                      placeholder="1000"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-foreground">Payment Method</Label>
                  <Select value={newOffer.payment_method_id} onValueChange={(value) => setNewOffer({ ...newOffer, payment_method_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map((method) => (
                        <SelectItem key={method.id} value={method.id}>
                          {method.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={createOffer} className="w-full bg-gradient-primary hover:opacity-90">
                  Create Offer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="offers" className="space-y-6">
          <TabsList>
            <TabsTrigger value="offers">Offers</TabsTrigger>
            <TabsTrigger value="trades">Trades</TabsTrigger>
          </TabsList>

          <TabsContent value="offers">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Created By</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Coin</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Limits</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center">Loading...</TableCell>
                    </TableRow>
                  ) : offers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center">No offers found</TableCell>
                    </TableRow>
                  ) : (
                    offers.map((offer) => (
                      <TableRow key={offer.id}>
                        <TableCell>{offer.profiles?.full_name || 'Unknown'}</TableCell>
                        <TableCell className="capitalize">{offer.offer_type}</TableCell>
                        <TableCell className="font-bold">{offer.coin_symbol}</TableCell>
                        <TableCell>${parseFloat(offer.price_per_coin).toFixed(2)}</TableCell>
                        <TableCell>
                          ${offer.min_amount} - ${offer.max_amount}
                        </TableCell>
                        <TableCell>{offer.payment_methods?.name || 'N/A'}</TableCell>
                        <TableCell>{getStatusBadge(offer.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {offer.status === 'active' && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => updateOfferStatus(offer.id, 'cancelled')}
                              >
                                Deactivate
                              </Button>
                            )}
                            {offer.status === 'cancelled' && (
                              <Button
                                size="sm"
                                onClick={() => updateOfferStatus(offer.id, 'active')}
                              >
                                Activate
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="trades">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Total Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">Loading...</TableCell>
                    </TableRow>
                  ) : trades.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">No trades found</TableCell>
                    </TableRow>
                  ) : (
                    trades.map((trade) => (
                      <TableRow key={trade.id}>
                        <TableCell>{trade.buyer?.full_name || 'Unknown'}</TableCell>
                        <TableCell>{trade.seller?.full_name || 'Unknown'}</TableCell>
                        <TableCell>{parseFloat(trade.amount).toFixed(8)}</TableCell>
                        <TableCell>${parseFloat(trade.total_price).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(trade.status)}</TableCell>
                        <TableCell>{new Date(trade.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {trade.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => updateTradeStatus(trade.id, 'completed')}
                                >
                                  Complete
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => updateTradeStatus(trade.id, 'cancelled')}
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                            {trade.status === 'disputed' && (
                              <Button
                                size="sm"
                                onClick={() => updateTradeStatus(trade.id, 'completed')}
                              >
                                Resolve
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminP2P;
