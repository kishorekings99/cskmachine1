'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CreditCard, ArrowLeft, Banknote, Smartphone, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function PaymentPage() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const level = searchParams.get('level');

    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | null>(null);

    const handlePayment = () => {
        setIsProcessing(true);
        // Simulate payment processing
        setTimeout(() => {
            router.push(`/kiosk/${params.id}/dispensing?level=${level}&payment=success`);
        }, 2000);
    };

    return (
        <div className="min-h-screen flex flex-col p-4" style={{ background: "url('/brassdabara.jpg')", backgroundPosition: 'center', backgroundSize: "cover", backgroundRepeat: "no-repeat" }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center justify-center min-h-screen">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl"
                >
                    <div className="flex items-center mb-6">
                        <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => router.back()}>
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                        <h1 className="text-2xl font-bold text-white ml-4">Select Payment Method</h1>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="bg-amber-900/40 p-4 rounded-xl border border-amber-500/30">
                            <p className="text-amber-200 text-sm mb-1">Total Amount</p>
                            <p className="text-3xl font-bold text-white">₹ 20.00</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <button
                            onClick={() => setPaymentMethod('upi')}
                            className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${paymentMethod === 'upi'
                                ? 'bg-gradient-to-r from-amber-600 to-amber-700 border-2 border-amber-300'
                                : 'bg-white/5 border border-white/10 hover:bg-white/10'
                                }`}
                        >
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/10 rounded-lg">
                                    <Smartphone className="h-6 w-6 text-white" />
                                </div>
                                <div className="text-left">
                                    <p className="text-lg font-semibold text-white">UPI / QR Code</p>
                                    <p className="text-sm text-gray-300">GPay, PhonePe, Paytm</p>
                                </div>
                            </div>
                            {paymentMethod === 'upi' && <CheckCircle className="h-6 w-6 text-white" />}
                        </button>

                        <button
                            onClick={() => setPaymentMethod('card')}
                            className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${paymentMethod === 'card'
                                ? 'bg-gradient-to-r from-amber-600 to-amber-700 border-2 border-amber-300'
                                : 'bg-white/5 border border-white/10 hover:bg-white/10'
                                }`}
                        >
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/10 rounded-lg">
                                    <CreditCard className="h-6 w-6 text-white" />
                                </div>
                                <div className="text-left">
                                    <p className="text-lg font-semibold text-white">Credit / Debit Card</p>
                                    <p className="text-sm text-gray-300">Visa, Mastercard, RuPay</p>
                                </div>
                            </div>
                            {paymentMethod === 'card' && <CheckCircle className="h-6 w-6 text-white" />}
                        </button>

                        <button
                            className="w-full p-4 rounded-xl flex items-center justify-between bg-white/5 border border-white/10 opacity-50 cursor-not-allowed"
                        >
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/10 rounded-lg">
                                    <Banknote className="h-6 w-6 text-white" />
                                </div>
                                <div className="text-left">
                                    <p className="text-lg font-semibold text-white">Cash</p>
                                    <p className="text-sm text-gray-300">Currently Unavailable</p>
                                </div>
                            </div>
                        </button>
                    </div>

                    <Button
                        className="w-full mt-8 h-12 text-lg font-semibold bg-green-600 hover:bg-green-700 text-white rounded-xl"
                        disabled={!paymentMethod || isProcessing}
                        onClick={handlePayment}
                    >
                        {isProcessing ? 'Processing Payment...' : 'Pay ₹20.00'}
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}
