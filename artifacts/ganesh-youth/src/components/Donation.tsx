import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Download, Heart, Clock, CheckCircle2, XCircle, Search } from 'lucide-react';
import qrCode from '@assets/IMG-20260702-WA0015-01_1783011086477.jpeg';
import logo from '@assets/Screenshot_20260628-170330_Instagram-01-removebg-preview_1783011086350.png';
import { useQueryClient } from '@tanstack/react-query';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

import { useCreateDonation, getListDonationsQueryKey, getGetDonationStatsQueryKey } from '@workspace/api-client-react';

const BASE = import.meta.env.BASE_URL;

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  amount: z.coerce.number().min(1, 'Amount must be at least ₹1'),
  message: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;
type DonationData = { id: number; name: string; amount: number; message?: string | null; status: string; createdAt: string };

export function Donation() {
  const [pendingDonation, setPendingDonation] = useState<DonationData | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [approvedDonation, setApprovedDonation] = useState<DonationData | null>(null);
  const [checkId, setCheckId] = useState('');
  const [checkLoading, setCheckLoading] = useState(false);
  const [checkError, setCheckError] = useState('');
  const receiptRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createDonation = useCreateDonation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', amount: 101, message: '' },
  });

  const onSubmit = (data: FormValues) => {
    createDonation.mutate({ data }, {
      onSuccess: (res) => {
        setPendingDonation(res as DonationData);
        form.reset();
        queryClient.invalidateQueries({ queryKey: getListDonationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDonationStatsQueryKey() });
      },
      onError: () => {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to process donation. Please try again.' });
      },
    });
  };

  const handleCheckStatus = async () => {
    const id = parseInt(checkId.trim(), 10);
    if (isNaN(id) || id < 1) { setCheckError('Enter a valid receipt number.'); return; }
    setCheckLoading(true);
    setCheckError('');
    try {
      const res = await fetch(`${BASE}api/donations/${id}`);
      if (!res.ok) { setCheckError('Donation not found. Check the number and try again.'); setCheckLoading(false); return; }
      const data: DonationData = await res.json();
      if (data.status === 'approved') {
        setApprovedDonation(data);
        setShowReceipt(true);
        setCheckError('');
      } else if (data.status === 'rejected') {
        setCheckError('This donation was not confirmed by the host.');
      } else {
        setCheckError('Still awaiting host confirmation. Please check back soon.');
      }
    } catch {
      setCheckError('Could not connect. Please try again.');
    }
    setCheckLoading(false);
  };

  const handleDownload = async () => {
    if (!receiptRef.current) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(receiptRef.current, { backgroundColor: '#FAF3E0', scale: 2 });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Receipt-${approvedDonation?.name || 'Donation'}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      toast({ variant: 'destructive', title: 'Download Failed', description: 'Could not generate the receipt image.' });
    }
  };

  return (
    <section className="py-24 px-4 bg-card border-y border-secondary/20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-4">Make a Donation</h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-12 bg-secondary" />
            <Heart className="text-secondary" fill="currentColor" size={20} />
            <div className="h-[1px] w-12 bg-secondary" />
          </div>
          <p className="text-lg text-foreground/80 font-sans">Support the association and receive the blessings of Lord Ganesha.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* QR Code */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center p-8 border-4 border-secondary rounded-xl bg-background text-center shadow-lg relative overflow-hidden"
          >
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, var(--color-secondary, #C9A84C) 0%, transparent 70%)' }} />
            <h3 className="text-2xl font-serif text-primary mb-2">Scan to Donate</h3>
            <p className="text-muted-foreground mb-8">Use any UPI app to scan the QR code below.</p>
            <div className="rounded-xl overflow-hidden border-4 border-secondary shadow-xl mb-4">
              <img src={qrCode} alt="UPI QR Code — 9390897367@fam" className="w-64 h-auto object-contain" />
            </div>
            <p className="text-sm text-accent font-medium font-mono">UPI: 9390897367@fam</p>
            <p className="text-xs text-muted-foreground mt-1">After payment, fill the form below.</p>
          </motion.div>

          {/* Form or Pending State */}
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <AnimatePresence mode="wait">
              {pendingDonation ? (
                <motion.div key="pending" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center p-8 border-4 border-secondary rounded-xl bg-background shadow-lg">
                  <Clock size={48} className="text-secondary mx-auto mb-4" />
                  <h3 className="text-2xl font-serif text-accent mb-2">Donation Submitted!</h3>
                  <p className="text-muted-foreground mb-4">Your receipt is awaiting host confirmation.</p>
                  <div className="bg-primary/10 rounded-lg px-6 py-4 mb-6 border border-secondary/30">
                    <p className="text-sm text-muted-foreground font-sans mb-1">Your Receipt Number</p>
                    <p className="text-4xl font-serif font-bold text-primary">#{String(pendingDonation.id).padStart(6, '0')}</p>
                    <p className="text-xs text-muted-foreground mt-1">Save this number to download your receipt once confirmed</p>
                  </div>
                  <p className="text-sm text-foreground/70 font-sans italic mb-6">
                    The host will verify your payment and confirm your receipt. This usually takes a few minutes.
                  </p>
                  <Button variant="outline" className="border-secondary" onClick={() => setPendingDonation(null)}>
                    Make Another Donation
                  </Button>
                </motion.div>
              ) : (
                <motion.div key="form">
                  <Card className="p-8 shadow-xl bg-background/50 border-secondary/30">
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground font-serif text-lg">Donor Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your full name" className="bg-card border-secondary/40 focus-visible:ring-primary h-12" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="amount" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground font-serif text-lg">Amount (₹)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-serif text-lg">₹</span>
                                <Input type="number" className="pl-10 bg-card border-secondary/40 focus-visible:ring-primary h-12 text-lg" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="message" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground font-serif text-lg">Personal Message <span className="text-sm text-muted-foreground">(Optional)</span></FormLabel>
                            <FormControl>
                              <Textarea placeholder="Leave a devoted message..." className="bg-card border-secondary/40 focus-visible:ring-primary min-h-[100px] resize-none" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <Button type="submit" className="w-full h-14 text-lg font-serif tracking-wide bg-primary hover:bg-accent text-primary-foreground transition-all shadow-md hover:shadow-lg" disabled={createDonation.isPending}>
                          {createDonation.isPending ? 'Submitting…' : 'Submit Donation'}
                        </Button>
                      </form>
                    </Form>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Check Receipt Status */}
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-14 max-w-lg mx-auto text-center">
          <h3 className="text-xl font-serif text-accent mb-2">Check Your Receipt</h3>
          <p className="text-sm text-muted-foreground mb-4 font-sans">Enter your receipt number to download once the host has confirmed.</p>
          <div className="flex gap-2">
            <Input
              placeholder="Receipt number e.g. 000012"
              value={checkId}
              onChange={(e) => { setCheckId(e.target.value); setCheckError(''); }}
              className="bg-background border-secondary/40 focus-visible:ring-primary h-11"
            />
            <Button onClick={handleCheckStatus} disabled={checkLoading} className="bg-primary text-primary-foreground h-11 px-5 font-sans">
              <Search size={16} className="mr-1" />
              {checkLoading ? '…' : 'Check'}
            </Button>
          </div>
          {checkError && <p className="text-sm text-destructive mt-2 font-sans">{checkError}</p>}
        </motion.div>
      </div>

      {/* Approved Receipt Dialog */}
      <Dialog open={showReceipt} onOpenChange={(open) => { setShowReceipt(open); if (!open) setApprovedDonation(null); }}>
        <DialogContent className="sm:max-w-md bg-background border-2 border-secondary shadow-2xl overflow-hidden p-0 rounded-none">
          <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, var(--color-accent, #C9A84C) 0%, transparent 70%)' }} />

          <div className="p-8 relative z-10" ref={receiptRef}>
            <div className="border-4 border-double border-accent/80 p-6 text-center bg-card/80 backdrop-blur-sm relative">
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-accent" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-accent" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-accent" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-accent" />

              {/* Logo */}
              <div className="flex justify-center mb-3">
                <img src={logo} alt="JSRFYA Logo" className="w-20 h-20 object-contain" />
              </div>

              <h3 className="text-xl font-serif text-accent font-bold mb-1 tracking-wide">Jai Shree Ram Friends</h3>
              <p className="text-base font-serif text-accent font-semibold mb-1">Youth Association</p>
              <p className="text-xs font-mono text-muted-foreground tracking-widest uppercase mb-4 pb-3 border-b-2 border-secondary/50">@team_jsrfya</p>

              {/* Verified badge */}
              <div className="inline-flex items-center gap-1.5 bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-green-300">
                <CheckCircle2 size={13} />
                Host Verified
              </div>

              <div className="space-y-3 text-left font-sans mb-6">
                <div className="flex justify-between border-b border-dashed border-secondary/30 pb-2">
                  <span className="text-muted-foreground">Receipt No.</span>
                  <span className="font-mono font-medium">{String(approvedDonation?.id ?? 0).padStart(6, '0')}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-secondary/30 pb-2">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">{approvedDonation?.createdAt ? new Date(approvedDonation.createdAt).toLocaleDateString('en-IN') : ''}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-secondary/30 pb-2">
                  <span className="text-muted-foreground">Devotee</span>
                  <span className="font-serif font-bold text-lg text-foreground">{approvedDonation?.name}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-secondary/30 pb-2">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-serif font-bold text-xl text-primary">₹{approvedDonation?.amount}</span>
                </div>
                {approvedDonation?.message && (
                  <div className="pt-1">
                    <span className="text-muted-foreground text-sm block mb-1">Message</span>
                    <span className="italic text-sm text-foreground/80 leading-relaxed block bg-background/50 p-2 rounded border border-secondary/20">"{approvedDonation.message}"</span>
                  </div>
                )}
              </div>

              <div className="text-center mt-4 pt-4 border-t-2 border-secondary/50">
                <p className="font-serif text-accent text-xl mb-1">धन्यवाद</p>
                <p className="text-sm text-muted-foreground italic">Thank you for your devotion</p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-muted border-t border-secondary/30 flex justify-end relative z-10">
            <Button onClick={handleDownload} variant="outline" className="border-secondary hover:bg-secondary/20">
              <Download className="mr-2" size={16} />
              Download Receipt
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
