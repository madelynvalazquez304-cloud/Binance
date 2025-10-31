import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const P2P = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    const { data } = await supabase
      .from('p2p_offers')
      .select('*, payment_methods:payment_method_id(*), profiles:created_by(*)')
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    if (data) setOffers(data);
  };

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground">P2P Marketplace</h1>
            <p className="text-muted-foreground">View available P2P offers from admin</p>
          </div>
          {isAdmin && (
            <Button className="bg-gradient-primary hover:opacity-90" onClick={() => window.location.href = '/admin/p2p'}>
              Manage Offers
            </Button>
          )}
        </div>

        <Tabs defaultValue="buy" className="mb-8">
          <TabsList className="glass border border-border/50">
            <TabsTrigger value="buy" className="text-foreground">Buy Offers</TabsTrigger>
            <TabsTrigger value="sell" className="text-foreground">Sell Offers</TabsTrigger>
          </TabsList>

          <TabsContent value="buy" className="space-y-4 mt-6">
            {offers.length === 0 ? (
              <Card className="glass p-12 border border-border/50">
                <div className="text-center text-muted-foreground">
                  No buy offers available at the moment
                </div>
              </Card>
            ) : (
              offers
                .filter(o => o.offer_type === 'sell')
                .map((offer) => (
                  <Card key={offer.id} className="glass p-6 hover:shadow-lg transition-all border border-border/50">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-2xl font-bold text-foreground">{offer.coin_symbol}</h3>
                        <Badge variant="outline" className="border-success text-success">
                          <TrendingDown className="mr-1 w-3 h-3" />
                          Buy
                        </Badge>
                      </div>
                      <div className="text-muted-foreground mb-4">
                        Seller: {offer.profiles?.full_name || "Anonymous"}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Price</div>
                          <div className="font-semibold text-foreground">${parseFloat(offer.price_per_coin).toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Min Amount</div>
                          <div className="font-semibold text-foreground">{parseFloat(offer.min_amount).toFixed(4)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Max Amount</div>
                          <div className="font-semibold text-foreground">{parseFloat(offer.max_amount).toFixed(4)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Payment</div>
                          <div className="font-semibold text-foreground">{offer.payment_methods?.name || "USDT"}</div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
            )}
          </TabsContent>

          <TabsContent value="sell" className="space-y-4 mt-6">
            {offers.length === 0 ? (
              <Card className="glass p-12 border border-border/50">
                <div className="text-center text-muted-foreground">
                  No sell offers available at the moment
                </div>
              </Card>
            ) : (
              offers
                .filter(o => o.offer_type === 'buy')
                .map((offer) => (
                  <Card key={offer.id} className="glass p-6 hover:shadow-lg transition-all border border-border/50">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-2xl font-bold text-foreground">{offer.coin_symbol}</h3>
                        <Badge variant="outline" className="border-warning text-warning">
                          <TrendingUp className="mr-1 w-3 h-3" />
                          Sell
                        </Badge>
                      </div>
                      <div className="text-muted-foreground mb-4">
                        Buyer: {offer.profiles?.full_name || "Anonymous"}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Price</div>
                          <div className="font-semibold text-foreground">${parseFloat(offer.price_per_coin).toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Min Amount</div>
                          <div className="font-semibold text-foreground">{parseFloat(offer.min_amount).toFixed(4)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Max Amount</div>
                          <div className="font-semibold text-foreground">{parseFloat(offer.max_amount).toFixed(4)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Payment</div>
                          <div className="font-semibold text-foreground">{offer.payment_methods?.name || "USDT"}</div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default P2P;
