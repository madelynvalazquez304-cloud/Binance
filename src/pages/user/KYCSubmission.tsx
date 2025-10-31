import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckCircle, XCircle, Clock } from "lucide-react";

const KYCSubmission = () => {
  const { user } = useAuth();
  const [forms, setForms] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const [formsRes, submissionsRes] = await Promise.all([
      supabase.from('kyc_forms').select('*').eq('is_active', true),
      supabase.from('kyc_submissions').select('*').eq('user_id', user!.id).order('created_at', { ascending: false })
    ]);

    if (formsRes.data) setForms(formsRes.data);
    if (submissionsRes.data) setSubmissions(submissionsRes.data);
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!selectedForm) return;

    const { error } = await supabase.from('kyc_submissions').insert([{
      user_id: user!.id,
      form_id: selectedForm.id,
      submission_data: formData
    }]);

    if (error) {
      toast.error("Failed to submit KYC");
    } else {
      toast.success("KYC submitted successfully");
      setFormData({});
      setSelectedForm(null);
      fetchData();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Clock className="w-5 h-5 text-warning" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen dark bg-background flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">KYC Verification</h1>

        {/* Previous Submissions */}
        {submissions.length > 0 && (
          <Card className="glass p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Your Submissions</h2>
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(sub.status)}
                    <div>
                      <div className="font-semibold">Submission</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(sub.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Badge variant={
                    sub.status === 'approved' ? 'default' :
                    sub.status === 'rejected' ? 'destructive' :
                    'secondary'
                  }>
                    {sub.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Available Forms */}
        {!selectedForm && (
          <Card className="glass p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <FileText className="w-6 h-6" />
              Available KYC Forms
            </h2>
            <div className="space-y-4">
              {forms.map((form) => (
                <div key={form.id} className="p-4 bg-secondary/20 rounded-lg">
                  <h3 className="font-bold text-lg">{form.name}</h3>
                  <p className="text-muted-foreground text-sm mb-3">{form.description}</p>
                  <Button onClick={() => setSelectedForm(form)} className="bg-gradient-primary">
                    Start Verification
                  </Button>
                </div>
              ))}
              {forms.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  No KYC forms available at the moment
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Form Submission */}
        {selectedForm && (
          <Card className="glass p-6">
            <h2 className="text-2xl font-bold mb-2">{selectedForm.name}</h2>
            <p className="text-muted-foreground mb-6">{selectedForm.description}</p>
            
            <div className="space-y-4">
              {selectedForm.fields.map((field: any, index: number) => (
                <div key={index}>
                  <Label>{field.label} {field.required && <span className="text-destructive">*</span>}</Label>
                  {field.type === 'text' && (
                    <Input
                      required={field.required}
                      placeholder={field.placeholder}
                      value={formData[field.label] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                    />
                  )}
                  {field.type === 'textarea' && (
                    <Textarea
                      required={field.required}
                      placeholder={field.placeholder}
                      value={formData[field.label] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                    />
                  )}
                  {field.type === 'file' && (
                    <Input
                      type="file"
                      required={field.required}
                      accept={field.accept}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setFormData({ ...formData, [field.label]: file.name });
                        }
                      }}
                    />
                  )}
                </div>
              ))}

              <div className="flex gap-3 pt-4">
                <Button onClick={handleSubmit} className="bg-gradient-primary">
                  Submit KYC
                </Button>
                <Button variant="outline" onClick={() => setSelectedForm(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default KYCSubmission;