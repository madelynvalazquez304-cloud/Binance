import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import QRCode from "qrcode";

const AdminSettings = () => {
  const [settings, setSettings] = useState<any>({});
  const [depositAddresses, setDepositAddresses] = useState<any[]>([]);
  const [withdrawalReqs, setWithdrawalReqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAddress, setNewAddress] = useState({
    coin_symbol: "",
    address: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [settingsRes, addressesRes, reqsRes] = await Promise.all([
      supabase.from('platform_settings').select('*'),
      supabase.from('deposit_addresses').select('*'),
      supabase.from('withdrawal_requirements').select('*')
    ]);

    if (settingsRes.data) {
      const settingsObj: any = {};
      settingsRes.data.forEach(item => {
        settingsObj[item.key] = item.value;
      });
      setSettings(settingsObj);
    }

    setDepositAddresses(addressesRes.data || []);
    setWithdrawalReqs(reqsRes.data || []);
    setLoading(false);
  };

  const updateSetting = async (key: string, value: any) => {
    const { error } = await supabase
      .from('platform_settings')
      .update({ value })
      .eq('key', key);

    if (error) {
      toast.error("Failed to update setting");
    } else {
      toast.success("Setting updated successfully");
      fetchData();
    }
  };

  const addDepositAddress = async () => {
    if (!newAddress.coin_symbol || !newAddress.address) {
      toast.error("Please fill in all fields");
      return;
    }

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(newAddress.address);

    const { error } = await supabase
      .from('deposit_addresses')
      .insert([{ ...newAddress, qr_code_url: qrCodeUrl }]);

    if (error) {
      toast.error("Failed to add address");
    } else {
      toast.success("Deposit address added");
      setNewAddress({ coin_symbol: "", address: "" });
      fetchData();
    }
  };

  const toggleAddressStatus = async (id: string, isActive: boolean) => {
    const { error } = await supabase
      .from('deposit_addresses')
      .update({ is_active: !isActive })
      .eq('id', id);

    if (error) {
      toast.error("Failed to update address");
    } else {
      toast.success("Address updated");
      fetchData();
    }
  };

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Platform Settings</h1>
          <p className="text-muted-foreground">Configure platform settings and information</p>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="deposits">Deposit Addresses</TabsTrigger>
            <TabsTrigger value="withdrawals">Withdrawal Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <div className="grid gap-6">
              <Card className="glass p-6">
                <h2 className="text-2xl font-bold mb-4">Site Information</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Website Title</Label>
                    <Input
                      value={settings.site_title || ""}
                      onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                      onBlur={(e) => updateSetting('site_title', JSON.stringify(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Website Description</Label>
                    <Textarea
                      value={settings.site_description || ""}
                      onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
                      onBlur={(e) => updateSetting('site_description', JSON.stringify(e.target.value))}
                    />
                  </div>
                </div>
              </Card>

              <Card className="glass p-6">
                <h2 className="text-2xl font-bold mb-4">Footer Information</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Company Name</Label>
                    <Input
                      value={settings.footer_info?.company || ""}
                      onChange={(e) => {
                        const newFooter = { ...settings.footer_info, company: e.target.value };
                        setSettings({ ...settings, footer_info: newFooter });
                      }}
                      onBlur={() => updateSetting('footer_info', settings.footer_info)}
                    />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input
                      value={settings.footer_info?.email || ""}
                      onChange={(e) => {
                        const newFooter = { ...settings.footer_info, email: e.target.value };
                        setSettings({ ...settings, footer_info: newFooter });
                      }}
                      onBlur={() => updateSetting('footer_info', settings.footer_info)}
                    />
                  </div>
                </div>
              </Card>

              <Card className="glass p-6">
                <h2 className="text-2xl font-bold mb-4">Social Media</h2>
                <div className="grid grid-cols-2 gap-4">
                  {['twitter', 'facebook', 'telegram', 'instagram'].map((platform) => (
                    <div key={platform}>
                      <Label className="capitalize">{platform}</Label>
                      <Input
                        value={settings.social_media?.[platform] || ""}
                        onChange={(e) => {
                          const newSocial = { ...settings.social_media, [platform]: e.target.value };
                          setSettings({ ...settings, social_media: newSocial });
                        }}
                        onBlur={() => updateSetting('social_media', settings.social_media)}
                        placeholder={`https://${platform}.com/...`}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="deposits">
            <Card className="glass p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-4">Add Deposit Address</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Coin Symbol</Label>
                    <Input
                      value={newAddress.coin_symbol}
                      onChange={(e) => setNewAddress({ ...newAddress, coin_symbol: e.target.value })}
                      placeholder="BTC, ETH, USDT"
                    />
                  </div>
                  <div>
                    <Label>Wallet Address</Label>
                    <Input
                      value={newAddress.address}
                      onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                      placeholder="0x..."
                    />
                  </div>
                </div>
                <Button onClick={addDepositAddress} className="mt-4">Add Address</Button>
              </div>

              <h2 className="text-2xl font-bold mb-4">Active Deposit Addresses</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Coin</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>QR Code</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {depositAddresses.map((addr) => (
                    <TableRow key={addr.id}>
                      <TableCell className="font-bold">{addr.coin_symbol}</TableCell>
                      <TableCell className="font-mono text-sm">{addr.address}</TableCell>
                      <TableCell>
                        {addr.qr_code_url && (
                          <img src={addr.qr_code_url} alt="QR" className="w-16 h-16" />
                        )}
                      </TableCell>
                      <TableCell>{addr.is_active ? 'Active' : 'Inactive'}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant={addr.is_active ? 'destructive' : 'default'}
                          onClick={() => toggleAddressStatus(addr.id, addr.is_active)}
                        >
                          {addr.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card className="glass p-6">
              <h2 className="text-2xl font-bold mb-4">Withdrawal Requirements</h2>
              <p className="text-muted-foreground mb-6">
                Configure minimum balance and requirements for withdrawals
              </p>
              {withdrawalReqs.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <Label>Minimum Balance</Label>
                    <Input
                      type="number"
                      step="0.00000001"
                      defaultValue={withdrawalReqs[0].min_balance}
                      onBlur={(e) => {
                        supabase
                          .from('withdrawal_requirements')
                          .update({ min_balance: parseFloat(e.target.value) })
                          .eq('id', withdrawalReqs[0].id)
                          .then(() => toast.success("Updated"));
                      }}
                    />
                  </div>
                  <div>
                    <Label>Fee Percentage</Label>
                    <Input
                      type="number"
                      step="0.1"
                      defaultValue={withdrawalReqs[0].fee_percentage}
                      onBlur={(e) => {
                        supabase
                          .from('withdrawal_requirements')
                          .update({ fee_percentage: parseFloat(e.target.value) })
                          .eq('id', withdrawalReqs[0].id)
                          .then(() => toast.success("Updated"));
                      }}
                    />
                  </div>
                  <div>
                    <Label>Daily Limit</Label>
                    <Input
                      type="number"
                      defaultValue={withdrawalReqs[0].daily_limit || ""}
                      onBlur={(e) => {
                        supabase
                          .from('withdrawal_requirements')
                          .update({ daily_limit: e.target.value ? parseFloat(e.target.value) : null })
                          .eq('id', withdrawalReqs[0].id)
                          .then(() => toast.success("Updated"));
                      }}
                    />
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminSettings;
