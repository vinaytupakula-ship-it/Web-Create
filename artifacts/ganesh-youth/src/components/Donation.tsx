import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Download, Heart } from 'lucide-react';
import qrCode from '@assets/IMG-20260702-WA0015-01_1783011086477.jpeg';
import { useQueryClient } from '@tanstack/react-query';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

import { useCreateDonation, getListDonationsQueryKey, getGetDonationStatsQueryKey } from '@workspace/api-client-react';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  amount: z.coerce.number().min(1, 'Amount must be at least ₹1'),
  message: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function Donation() {
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastDonation, setLastDonation] = useState<any>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createDonation = useCreateDonation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      amount: 101,
      message: '',
    },
  });

  const onSubmit = (data: FormValues) => {
    createDonation.mutate({ data }, {
      onSuccess: (res) => {
        setLastDonation(res);
        setShowReceipt(true);
        form.reset();
        
        queryClient.invalidateQueries({ queryKey: getListDonationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDonationStatsQueryKey() });
        
        toast({
          title: "Donation Successful",
          description: "Thank you for your devotion.",
        });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to process donation. Please try again.",
        });
      }
    });
  };

  const handleDownload = async () => {
    if (!receiptRef.current) return;
    try {
      // Dynamic import to avoid SSR/Workspace build issues
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(receiptRef.current, {
        backgroundColor: '#FAF3E0',
        scale: 2,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Receipt-${lastDonation?.name || 'Donation'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate receipt", err);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Could not generate the receipt image.",
      });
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
          {/* QR Code Section */}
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

          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card className="p-8 shadow-xl bg-background/50 border-secondary/30">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-serif text-lg">Donor Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your full name" className="bg-card border-secondary/40 focus-visible:ring-primary h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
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
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-serif text-lg">Personal Message <span className="text-sm text-muted-foreground">(Optional)</span></FormLabel>
                        <FormControl>
                          <Textarea placeholder="Leave a devoted message..." className="bg-card border-secondary/40 focus-visible:ring-primary min-h-[100px] resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg font-serif tracking-wide bg-primary hover:bg-accent text-primary-foreground transition-all shadow-md hover:shadow-lg"
                    disabled={createDonation.isPending}
                  >
                    {createDonation.isPending ? "Submitting..." : "Submit Donation"}
                  </Button>
                </form>
              </Form>
            </Card>
          </motion.div>
        </div>
      </div>

      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="sm:max-w-md bg-background border-2 border-secondary shadow-2xl overflow-hidden p-0 rounded-none">
          {/* Background overlay */}
          <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, var(--color-accent, #C9A84C) 0%, transparent 70%)' }} />
          
          <div className="p-8 relative z-10" ref={receiptRef}>
            <div className="border-4 border-double border-accent/80 p-6 text-center bg-card/80 backdrop-blur-sm relative">
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-accent" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-accent" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-accent" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-accent" />
              
              <div className="text-4xl text-primary font-serif mb-2">ॐ</div>
              <h3 className="text-xl font-serif text-accent font-bold mb-1 tracking-wide">Jai Shree Ram Friends</h3>
              <p className="text-base font-serif text-accent font-semibold mb-1">Youth Association</p>
              <p className="text-xs font-mono text-muted-foreground tracking-widest uppercase mb-6 pb-4 border-b-2 border-secondary/50">@team_jsrfya</p>
              
              <div className="space-y-4 text-left font-sans mb-8">
                <div className="flex justify-between border-b border-border border-dashed pb-2">
                  <span className="text-muted-foreground">Receipt No.</span>
                  <span className="font-mono font-medium">{lastDonation?.id?.toString().padStart(6, '0') || '000000'}</span>
                </div>
                <div className="flex justify-between border-b border-border border-dashed pb-2">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">{new Date().toLocaleDateString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-b border-border border-dashed pb-2">
                  <span className="text-muted-foreground">Devotee</span>
                  <span className="font-serif font-bold text-lg text-foreground">{lastDonation?.name}</span>
                </div>
                <div className="flex justify-between border-b border-border border-dashed pb-2">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-serif font-bold text-xl text-primary">₹{lastDonation?.amount}</span>
                </div>
                {lastDonation?.message && (
                  <div className="pt-2">
                    <span className="text-muted-foreground text-sm block mb-1">Message</span>
                    <span className="italic text-sm text-foreground/80 leading-relaxed block bg-background/50 p-2 rounded border border-secondary/20">"{lastDonation.message}"</span>
                  </div>
                )}
              </div>
              
              <div className="text-center mt-6 pt-4 border-t-2 border-secondary/50">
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
