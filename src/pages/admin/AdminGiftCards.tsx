import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const AdminGiftCards = () => {
  const [giftCards, setGiftCards] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCard, setNewCard] = useState({
    brand: "",
    name: "",
    rate_percentage: "",
    countries: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [cardsRes, salesRes] = await Promise.all([
      supabase.from('gift_cards').select('*').order('created_at', { ascending: false }),
      supabase.from('gift_card_sales').select('*, profiles:user_id (full_name), gift_card:gift_card_id (brand, name)').order('created_at', { ascending: false })
    ]);

    if (cardsRes.error) toast.error("Failed to fetch gift cards");
    if (salesRes.error) toast.error("Failed to fetch sales");

    setGiftCards(cardsRes.data || []);
    setSales(salesRes.data || []);
    setLoading(false);
  };

  const createGiftCard = async () => {
    const { error } = await supabase.from('gift_cards').insert([{
      ...newCard,
      rate_percentage: parseFloat(newCard.rate_percentage),
      countries: newCard.countries.split(',').map(c => c.trim()).filter(Boolean)
    }]);

    if (error) {
      toast.error("Failed to create gift card");
    } else {
      toast.success("Gift card created successfully");
      setNewCard({ brand: "", name: "", rate_percentage: "", countries: "" });
      fetchData();
    }
  };

  const updateSaleStatus = async (saleId: string, status: string, adminNotes?: string) => {
    const { error } = await supabase
      .from('gift_card_sales')
      .update({ status, admin_notes: adminNotes || null })
      .eq('id', saleId);

    if (error) {
      toast.error("Failed to update sale");
    } else {
      toast.success("Sale updated successfully");
      fetchData();
    }
  };

  const toggleCardStatus = async (cardId: string, isActive: boolean) => {
    const { error } = await supabase
      .from('gift_cards')
      .update({ is_active: !isActive })
      .eq('id', cardId);

    if (error) {
      toast.error("Failed to update card");
    } else {
      toast.success("Card updated successfully");
      fetchData();
    }
  };

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Gift Cards Management</h1>
            <p className="text-muted-foreground">Manage gift card types and sales</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>Add Gift Card Type</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Gift Card Type</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Brand</Label>
                  <Input
                    value={newCard.brand}
                    onChange={(e) => setNewCard({ ...newCard, brand: e.target.value })}
                    placeholder="Amazon, iTunes, etc."
                  />
                </div>
                <div>
                  <Label>Name</Label>
                  <Input
                    value={newCard.name}
                    onChange={(e) => setNewCard({ ...newCard, name: e.target.value })}
                    placeholder="Amazon Gift Card"
                  />
                </div>
                <div>
                  <Label>Rate Percentage</Label>
                  <Input
                    type="number"
                    value={newCard.rate_percentage}
                    onChange={(e) => setNewCard({ ...newCard, rate_percentage: e.target.value })}
                    placeholder="85.5"
                  />
                </div>
                <div>
                  <Label>Countries (comma-separated)</Label>
                  <Input
                    value={newCard.countries}
                    onChange={(e) => setNewCard({ ...newCard, countries: e.target.value })}
                    placeholder="US, UK, CA"
                  />
                </div>
                <Button onClick={createGiftCard} className="w-full">Create Gift Card</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="sales" className="space-y-6">
          <TabsList>
            <TabsTrigger value="sales">Pending Sales</TabsTrigger>
            <TabsTrigger value="all-sales">All Sales</TabsTrigger>
            <TabsTrigger value="cards">Gift Card Types</TabsTrigger>
          </TabsList>

          <TabsContent value="sales">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Card Type</TableHead>
                    <TableHead>Card Value</TableHead>
                    <TableHead>Payout</TableHead>
                    <TableHead>Card Code</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.filter(s => s.status === 'pending').map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>{sale.profiles?.full_name || 'Unknown'}</TableCell>
                      <TableCell>{sale.gift_card?.brand} - {sale.gift_card?.name}</TableCell>
                      <TableCell>${parseFloat(sale.card_value).toFixed(2)}</TableCell>
                      <TableCell>${parseFloat(sale.payout_amount).toFixed(2)}</TableCell>
                      <TableCell className="font-mono text-sm">{sale.card_code}</TableCell>
                      <TableCell>
                        {sale.card_image_url ? (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="link" size="sm">View Image</Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle className="text-foreground">Gift Card Image</DialogTitle>
                              </DialogHeader>
                              <img src={sale.card_image_url} alt="Gift card" className="w-full h-auto rounded" />
                            </DialogContent>
                          </Dialog>
                        ) : (
                          <span className="text-muted-foreground text-sm">No image</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateSaleStatus(sale.id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              const notes = prompt("Rejection reason:");
                              if (notes) updateSaleStatus(sale.id, 'rejected', notes);
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="all-sales">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Card Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Payout</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>{sale.profiles?.full_name || 'Unknown'}</TableCell>
                      <TableCell>{sale.gift_card?.brand}</TableCell>
                      <TableCell>${parseFloat(sale.card_value).toFixed(2)}</TableCell>
                      <TableCell>${parseFloat(sale.payout_amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={sale.status === 'approved' ? 'default' : sale.status === 'rejected' ? 'destructive' : 'secondary'}>
                          {sale.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(sale.created_at).toLocaleDateString()}</TableCell>
                      <TableCell className="text-sm">{sale.admin_notes || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="cards">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Brand</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Rate %</TableHead>
                    <TableHead>Countries</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {giftCards.map((card) => (
                    <TableRow key={card.id}>
                      <TableCell className="font-bold">{card.brand}</TableCell>
                      <TableCell>{card.name}</TableCell>
                      <TableCell>{card.rate_percentage}%</TableCell>
                      <TableCell>{card.countries?.join(', ') || 'All'}</TableCell>
                      <TableCell>
                        <Badge variant={card.is_active ? 'default' : 'secondary'}>
                          {card.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant={card.is_active ? 'destructive' : 'default'}
                          onClick={() => toggleCardStatus(card.id, card.is_active)}
                        >
                          {card.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminGiftCards;
