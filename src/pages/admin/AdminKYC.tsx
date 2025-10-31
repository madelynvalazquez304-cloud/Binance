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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";

interface FormField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'file' | 'email' | 'number';
  required: boolean;
}

const AdminKYC = () => {
  const [forms, setForms] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newForm, setNewForm] = useState({
    name: "",
    description: "",
    fields: [] as FormField[]
  });
  const [newField, setNewField] = useState<FormField>({
    name: "",
    label: "",
    type: "text",
    required: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [formsRes, submissionsRes] = await Promise.all([
      supabase.from('kyc_forms').select('*').order('created_at', { ascending: false }),
      supabase.from('kyc_submissions').select('*, profiles:user_id (full_name), kyc_forms:form_id (name)').order('created_at', { ascending: false })
    ]);

    if (formsRes.error) {
      toast.error("Failed to fetch forms");
      console.error(formsRes.error);
    }
    if (submissionsRes.error) {
      toast.error("Failed to fetch submissions");
      console.error(submissionsRes.error);
    }

    setForms(formsRes.data || []);
    setSubmissions(submissionsRes.data || []);
    setLoading(false);
  };

  const addField = () => {
    if (!newField.name || !newField.label) {
      toast.error("Please fill in field name and label");
      return;
    }
    setNewForm({
      ...newForm,
      fields: [...newForm.fields, { ...newField }]
    });
    setNewField({ name: "", label: "", type: "text", required: true });
  };

  const removeField = (index: number) => {
    setNewForm({
      ...newForm,
      fields: newForm.fields.filter((_, i) => i !== index)
    });
  };

  const createForm = async () => {
    if (!newForm.name || newForm.fields.length === 0) {
      toast.error("Please provide form name and at least one field");
      return;
    }

    const { error } = await supabase.from('kyc_forms').insert([{
      name: newForm.name,
      description: newForm.description,
      fields: newForm.fields as any
    }]);

    if (error) {
      toast.error("Failed to create form");
    } else {
      toast.success("Form created successfully");
      setNewForm({ name: "", description: "", fields: [] });
      fetchData();
    }
  };

  const updateSubmissionStatus = async (submissionId: string, status: string, adminNotes?: string) => {
    const { error } = await supabase
      .from('kyc_submissions')
      .update({ 
        status, 
        admin_notes: adminNotes || null,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', submissionId);

    if (error) {
      toast.error("Failed to update submission");
    } else {
      // Update user KYC status in profile
      const submission = submissions.find(s => s.id === submissionId);
      if (submission) {
        await supabase
          .from('profiles')
          .update({ kyc_status: status })
          .eq('id', submission.user_id);
      }
      toast.success("Submission updated successfully");
      fetchData();
    }
  };

  return (
    <div className="min-h-screen dark bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-foreground">KYC Management</h1>
            <p className="text-muted-foreground">Create KYC forms and review submissions</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary hover:opacity-90">Create KYC Form</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create KYC Form</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <Label>Form Name</Label>
                  <Input
                    value={newForm.name}
                    onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                    placeholder="Basic KYC Verification"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newForm.description}
                    onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                    placeholder="Form description..."
                  />
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-bold mb-4">Form Fields</h3>
                  <div className="space-y-3 mb-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Field Name (ID)</Label>
                        <Input
                          value={newField.name}
                          onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                          placeholder="full_name"
                        />
                      </div>
                      <div>
                        <Label>Field Label</Label>
                        <Input
                          value={newField.label}
                          onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                          placeholder="Full Name"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Field Type</Label>
                        <Select value={newField.type} onValueChange={(value: any) => setNewField({ ...newField, type: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="textarea">Text Area</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="number">Number</SelectItem>
                            <SelectItem value="file">File Upload</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end">
                        <Button onClick={addField} className="w-full">
                          <Plus size={16} className="mr-2" /> Add Field
                        </Button>
                      </div>
                    </div>
                  </div>

                  {newForm.fields.length > 0 && (
                    <div className="space-y-2">
                      <Label>Added Fields:</Label>
                      {newForm.fields.map((field, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
                          <div>
                            <span className="font-bold">{field.label}</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              ({field.type}) {field.required && '*'}
                            </span>
                          </div>
                          <Button size="sm" variant="destructive" onClick={() => removeField(index)}>
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button onClick={createForm} className="w-full">Create Form</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="submissions" className="space-y-6">
          <TabsList>
            <TabsTrigger value="submissions">Pending Submissions</TabsTrigger>
            <TabsTrigger value="all">All Submissions</TabsTrigger>
            <TabsTrigger value="forms">KYC Forms</TabsTrigger>
          </TabsList>

          <TabsContent value="submissions">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Form</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.filter(s => s.status === 'pending').map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{submission.profiles?.full_name || 'Unknown'}</TableCell>
                      <TableCell>{submission.kyc_forms?.name || 'N/A'}</TableCell>
                      <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="link" size="sm">View Data</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Submission Data</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-3">
                              {Object.entries(submission.submission_data).map(([key, value]) => (
                                <div key={key}>
                                  <Label className="capitalize">{key.replace(/_/g, ' ')}</Label>
                                  <p className="text-sm mt-1">{String(value)}</p>
                                </div>
                              ))}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateSubmissionStatus(submission.id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              const notes = prompt("Rejection reason:");
                              if (notes) updateSubmissionStatus(submission.id, 'rejected', notes);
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

          <TabsContent value="all">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Form</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Reviewed</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{submission.profiles?.full_name || 'Unknown'}</TableCell>
                      <TableCell>{submission.kyc_forms?.name || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={submission.status === 'approved' ? 'default' : submission.status === 'rejected' ? 'destructive' : 'secondary'}>
                          {submission.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>{submission.reviewed_at ? new Date(submission.reviewed_at).toLocaleDateString() : '-'}</TableCell>
                      <TableCell className="text-sm">{submission.admin_notes || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="forms">
            <Card className="glass p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Fields</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {forms.map((form) => (
                    <TableRow key={form.id}>
                      <TableCell className="font-bold">{form.name}</TableCell>
                      <TableCell>{form.description}</TableCell>
                      <TableCell>{form.fields?.length || 0} fields</TableCell>
                      <TableCell>
                        <Badge variant={form.is_active ? 'default' : 'secondary'}>
                          {form.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(form.created_at).toLocaleDateString()}</TableCell>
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

export default AdminKYC;
