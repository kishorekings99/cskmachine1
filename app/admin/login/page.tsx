'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Coffee, Eye, EyeClosed, EyeOff, Lock, Mail } from 'lucide-react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminLogin() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showpss,setshowpss]=useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const res = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));

            if (res.data.role === 'SUPER_ADMIN') {
                router.push('/admin/dashboard');
            } else {
                router.push('/facility/dashboard');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const showpassword=()=>{
setshowpss(!showpss)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative w-full max-w-md p-8 glass rounded-2xl shadow-2xl"
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="p-3 bg-primary/20 rounded-full mb-4">
                        <Coffee className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
                    <p className="text-muted-foreground">Sign in to manage facilities</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-4">
                        <div className="relative">
                            <Mail className="absolute left-3 top-5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="email"
                                placeholder="Email Address"
                                className="pl-10"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="relative flex items-center">
                            <Lock className="absolute left-3 top-5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type={showpss?'text':'password'}
                                placeholder="Password"
                                className="pl-10"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            {showpss?
                            <Eye className="absolute right-3 top-5 h-4 w-4 text-muted-foreground cursor-pointer" onClick={showpassword}  />:
                                                        <EyeOff className="absolute right-3 top-5 h-4 w-4 text-muted-foreground cursor-pointer" onClick={showpassword}  />
                            }
                        </div>
                    </div>

                    {error && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-sm text-red-400 text-center"
                        >
                            {error}
                        </motion.p>
                    )}

                    <Button
                        type="submit"
                        className="w-full cursor-pointer"
                        size="lg"
                        isLoading={isLoading}
                        variant='primary'
                    >
                        Sign In
                    </Button>
                </form>
            </motion.div>
        </div>
    );
}
