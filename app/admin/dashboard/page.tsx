'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Building2, Plus, LogOut, Server } from 'lucide-react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface Facility {
    id: number;
    name: string;
    location: string;
    _count: {
        machines: number;
    };
}

export default function AdminDashboard() {
    const router = useRouter();
    const [facilities, setFacilities] = useState<Facility[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [newFacility, setNewFacility] = useState({ name: '', location: '' });

    useEffect(() => {
        fetchFacilities();
    }, []);

    const fetchFacilities = async () => {
        try {
            const res = await api.get('/facilities');
            setFacilities(res.data);
        } catch (error) {
            console.error('Failed to fetch facilities', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/facilities', newFacility);
            setShowCreate(false);
            setNewFacility({ name: '', location: '' });
            fetchFacilities();
        } catch (error) {
            console.error('Failed to create facility', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/admin/login');
    };

    return (
        <div className="min-h-screen bg-black p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                        <p className="text-muted-foreground">Manage your facilities and machines</p>
                    </div>
                    <Button className='bg-gray-700 cursor-pointer' onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </div>

                {/* Stats / Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass p-6 rounded-xl flex items-center space-x-4">
                        <div className="p-3 bg-primary/20 rounded-lg">
                            <Building2 className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Total Facilities</p>
                            <p className="text-2xl font-bold text-white">{facilities.length}</p>
                        </div>
                    </div>

                    <div className="glass p-6 rounded-xl flex items-center space-x-4">
                        <div className="p-3 bg-accent/20 rounded-lg">
                            <Server className="h-6 w-6 text-accent" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Total Machines</p>
                            <p className="text-2xl font-bold text-white">
                                {facilities.reduce((acc, curr) => acc + curr._count.machines, 0)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-end">
                        <Button variant='primary' onClick={() => setShowCreate(!showCreate)} size="lg"  className='cursor-pointer'>
                            <Plus className="mr-2 h-5 w-5" />
                            Add Facility
                        </Button>
                    </div>
                </div>

                {/* Create Form */}
                {showCreate && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="glass p-6 rounded-xl border-l-4 border-primary"
                    >
                        <h3 className="text-lg font-semibold text-white mb-4">New Facility Details</h3>
                        <form onSubmit={handleCreate} className="flex gap-4 items-end">
                            <Input
                                placeholder="Facility Name"
                                value={newFacility.name}
                                onChange={(e) => setNewFacility({ ...newFacility, name: e.target.value })}
                                required
                            />
                            <Input
                                placeholder="Location"
                                value={newFacility.location}
                                onChange={(e) => setNewFacility({ ...newFacility, location: e.target.value })}
                                required
                            />
                            <Button type="submit">Create Facility</Button>
                        </form>
                    </motion.div>
                )}

                {/* Facilities Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {facilities.map((facility) => (
                        <motion.div
                            key={facility.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass p-6 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
                            onClick={() => router.push(`/admin/facilities/${facility.id}`)}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-secondary rounded-lg group-hover:bg-primary/20 transition-colors">
                                    <Building2 className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-white/10 rounded-full text-muted-foreground">
                                    ID: {facility.id}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">{facility.name}</h3>
                            <p className="text-sm text-muted-foreground mb-4">{facility.location}</p>

                            <div className="flex items-center text-sm text-muted-foreground border-t border-white/10 pt-4">
                                <Server className="mr-2 h-4 w-4" />
                                {facility._count.machines} Machines Installed
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
