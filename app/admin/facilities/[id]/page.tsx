'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Coffee, Lock, Unlock, Wrench, CheckCircle, Trash2, X, Edit, Save, QrCode } from 'lucide-react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import QRCode from "react-qr-code";

interface Machine {
    id: number;
    name: string;
    status: 'ENABLED' | 'DISABLED' | 'MAINTENANCE';
    lockStatus: 'LOCKED' | 'UNLOCKED';
    maintenanceReason?: string;
    paymentEnabled: boolean;
}

interface SystemConfig {
    id: number;
    option: number;
    decoctionTime: number;
    milkTime: number;
    milkReverseTime: number;
    decoctionReverseTime: number;
    milkDelayTime: number;
    decoctionDelayTime: number;
}

export default function FacilityDetail() {
    const params = useParams();
    const router = useRouter();
    const [machines, setMachines] = useState<Machine[]>([]);
    const [newMachineName, setNewMachineName] = useState('');
    const [paymentEnabled, setPaymentEnabled] = useState(false);
    const [showAdd, setShowAdd] = useState(false);

    // Config Modal State
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [machineConfigs, setMachineConfigs] = useState<SystemConfig[]>([]);
    const [editingMachineId, setEditingMachineId] = useState<number | null>(null);

    // QR Modal State
    const [showQRModal, setShowQRModal] = useState(false);
    const [selectedMachineForQR, setSelectedMachineForQR] = useState<Machine | null>(null);

    useEffect(() => {
        fetchMachines();
    }, []);

    const fetchMachines = async () => {
        try {
            const res = await api.get(`/machines?facilityId=${params.id}`);
            setMachines(res.data);
        } catch (error) {
            console.error('Failed to fetch machines', error);
        }
    };

    const handleInitialRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setEditingMachineId(null);
        // Fetch default configs and show modal
        try {
            const res = await api.get('/machines/system-config');
            setMachineConfigs(res.data);
            setShowConfigModal(true);
        } catch (error) {
            console.error('Failed to fetch defaults', error);
            alert('Failed to load configuration defaults.');
        }
    };

    const handleEditConfig = async (machineId: number) => {
        setEditingMachineId(machineId);
        try {
            const res = await api.get(`/machines/${machineId}`);
            // Check if configs exist in the response
            if (res.data.configs && res.data.configs.length > 0) {
                setMachineConfigs(res.data.configs);
            } else {
                // Fallback to system config if machine has no configs? Or empty.
                // Ideally if machine exists it should have configs.
                // If not, maybe fetch system config?
                const sysRes = await api.get('/machines/system-config');
                setMachineConfigs(sysRes.data);
            }
            setShowConfigModal(true);
        } catch (error) {
            console.error('Failed to fetch machine details', error);
            alert('Failed to load machine configuration.');
        }
    };

    const handleShowQR = (machine: Machine) => {
        setSelectedMachineForQR(machine);
        setShowQRModal(true);
    };

    const downloadQR = () => {
        const svg = document.getElementById("qr-code-container")?.querySelector("svg");
        if (!svg) return;

        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx?.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.download = `QR_Machine_${selectedMachineForQR?.id}.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
        };
        img.src = "data:image/svg+xml;base64," + btoa(svgData);
    };

    const handleConfigChange = (index: number, field: keyof SystemConfig, value: string) => {
        const updatedConfigs = [...machineConfigs];
        updatedConfigs[index] = {
            ...updatedConfigs[index],
            [field]: parseFloat(value) || 0
        };
        setMachineConfigs(updatedConfigs);
    };

    const handleFinalRegister = async () => {
        try {
            if (editingMachineId) {
                // Update Existing Machine Config
                await api.put(`/machines/${editingMachineId}/config`, {
                    configs: machineConfigs
                });
                alert('Configuration updated successfully!');
            } else {
                // Register New Machine
                await api.post('/machines', {
                    name: newMachineName,
                    facilityId: params.id,
                    paymentEnabled,
                    configs: machineConfigs
                });
                setNewMachineName('');
                setPaymentEnabled(false);
                setShowAdd(false);
            }
            setShowConfigModal(false);
            fetchMachines();
        } catch (error) {
            console.error('Failed to save machine', error);
            alert('Failed to save changes.');
        }
    };

    const updateStatus = async (id: number, updates: Partial<Machine>) => {
        try {
            await api.patch(`/machines/${id}/status`, updates);
            fetchMachines();
        } catch (error) {
            console.error('Failed to update status', error);
        }
    };

    return (
        <div className="min-h-screen bg-black p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-white">Facility Management</h1>
                        <p className="text-muted-foreground">Manage machines for Facility ID: {params.id}</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end">
                    <Button onClick={() => setShowAdd(!showAdd)}>
                        <Plus className="mr-2 h-5 w-5" />
                        Register Machine
                    </Button>
                </div>

                {/* Add Machine Form */}
                {showAdd && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="glass p-6 rounded-xl border-l-4 border-accent"
                    >
                        <form onSubmit={handleInitialRegister} className="flex gap-4 items-end">
                            <Input
                                placeholder="Machine Name / ID"
                                value={newMachineName}
                                onChange={(e) => setNewMachineName(e.target.value)}
                                required
                            />
                            <div className="flex items-center space-x-2 bg-white/10 p-2 rounded-lg">
                                <input
                                    type="checkbox"
                                    id="paymentToggle"
                                    checked={paymentEnabled}
                                    onChange={(e) => setPaymentEnabled(e.target.checked)}
                                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <label htmlFor="paymentToggle" className="text-white text-sm font-medium cursor-pointer">
                                    Enable Payment
                                </label>
                            </div>
                            <Button type="submit" className='bg-gray-700' variant="secondary">Configure & Register</Button>
                        </form>
                    </motion.div>
                )}

                {/* Machines List */}
                <div className="grid grid-cols-1 gap-4">
                    {machines.map((machine) => (
                        <motion.div
                            key={machine.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass p-6 rounded-xl flex items-center justify-between"
                        >
                            <div className="flex items-center space-x-4">
                                <div className={`p-3 rounded-full ${machine.status === 'MAINTENANCE' ? 'bg-yellow-500/20 text-yellow-500' :
                                    machine.lockStatus === 'LOCKED' ? 'bg-red-500/20 text-red-500' :
                                        'bg-green-500/20 text-green-500'
                                    }`}>
                                    <Coffee className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">
                                        {machine.name} <span className="text-sm font-normal text-muted-foreground ml-2">(ID: {machine.id})</span>
                                    </h3>
                                    <div className="flex items-center space-x-2 text-sm">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${machine.status === 'ENABLED' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                                            }`}>
                                            {machine.status}
                                        </span>
                                        <span className="text-muted-foreground">•</span>
                                        <span className="text-muted-foreground">
                                            {machine.lockStatus === 'LOCKED' ? 'Locked' : 'Available'}
                                        </span>
                                        <span className="text-muted-foreground">•</span>
                                        <span className={`text-xs font-medium ${machine.paymentEnabled ? 'text-green-400' : 'text-gray-400'}`}>
                                            {machine.paymentEnabled ? 'Payment ON' : 'Payment OFF'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleShowQR(machine)}
                                    className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                                >
                                    <QrCode className="mr-2 h-4 w-4" />
                                    QR Code
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleEditConfig(machine.id)}
                                    className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                                >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Config
                                </Button>
                                {machine.lockStatus === 'LOCKED' ? (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => updateStatus(machine.id, { lockStatus: 'UNLOCKED' })}
                                    >
                                        <Unlock className="mr-2 h-4 w-4" />
                                        Unlock
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                        onClick={() => updateStatus(machine.id, { lockStatus: 'LOCKED' })}
                                    >
                                        <Lock className="mr-2 h-4 w-4" />
                                        Lock
                                    </Button>
                                )}

                                {machine.status === 'MAINTENANCE' ? (
                                    <Button
                                        size="sm"
                                        variant="primary"
                                        onClick={() => updateStatus(machine.id, { status: 'ENABLED' })}
                                    >
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        Enable
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        onClick={() => updateStatus(machine.id, { status: 'MAINTENANCE', maintenanceReason: 'Routine Check' })}
                                    >
                                        <Wrench className="mr-2 h-4 w-4" />
                                        Maintenance
                                    </Button>
                                )}

                                <Button
                                    size="sm"
                                    variant={machine.paymentEnabled ? 'primary' : 'outline'}
                                    onClick={() => updateStatus(machine.id, { paymentEnabled: !machine.paymentEnabled })}
                                    className={machine.paymentEnabled ? 'bg-green-600 hover:bg-green-700' : ''}
                                >
                                    ₹ {machine.paymentEnabled ? 'Enabled' : 'Disabled'}
                                </Button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Configuration Modal */}
                {showConfigModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-zinc-900 w-full max-w-6xl p-6 rounded-2xl border border-zinc-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-white">
                                    {editingMachineId ? 'Edit Configuration' : 'New Machine Configuration'}
                                </h2>
                                <button onClick={() => setShowConfigModal(false)} className="text-gray-400 hover:text-white">
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="overflow-y-auto flex-1 mb-6">
                                <table className="w-full text-left bg-zinc-800/50 rounded-lg overflow-hidden">
                                    <thead className="text-xs uppercase bg-zinc-800 text-gray-400">
                                        <tr>
                                            <th className="px-4 py-3">Option</th>
                                            <th className="px-4 py-3">Decoction (s)</th>
                                            <th className="px-4 py-3">Milk (s)</th>
                                            <th className="px-4 py-3">Milk Rev (s)</th>
                                            <th className="px-4 py-3">Dec Rev (s)</th>
                                            <th className="px-4 py-3">Milk Dly (s)</th>
                                            <th className="px-4 py-3">Dec Dly (s)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-700">
                                        {machineConfigs.map((config, index) => (
                                            <tr key={config.option} className="hover:bg-zinc-700/50 text-sm text-gray-200">
                                                <td className="px-4 py-3 font-medium text-white">{config.option}</td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={config.decoctionTime}
                                                        onChange={(e) => handleConfigChange(index, 'decoctionTime', e.target.value)}
                                                        className="w-20 bg-zinc-700 border border-zinc-600 rounded px-2 py-1 text-white focus:outline-none focus:border-amber-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={config.milkTime}
                                                        onChange={(e) => handleConfigChange(index, 'milkTime', e.target.value)}
                                                        className="w-20 bg-zinc-700 border border-zinc-600 rounded px-2 py-1 text-white focus:outline-none focus:border-amber-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={config.milkReverseTime}
                                                        onChange={(e) => handleConfigChange(index, 'milkReverseTime', e.target.value)}
                                                        className="w-20 bg-zinc-700 border border-zinc-600 rounded px-2 py-1 text-white focus:outline-none focus:border-amber-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={config.decoctionReverseTime}
                                                        onChange={(e) => handleConfigChange(index, 'decoctionReverseTime', e.target.value)}
                                                        className="w-20 bg-zinc-700 border border-zinc-600 rounded px-2 py-1 text-white focus:outline-none focus:border-amber-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={config.milkDelayTime}
                                                        onChange={(e) => handleConfigChange(index, 'milkDelayTime', e.target.value)}
                                                        className="w-20 bg-zinc-700 border border-zinc-600 rounded px-2 py-1 text-white focus:outline-none focus:border-amber-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={config.decoctionDelayTime}
                                                        onChange={(e) => handleConfigChange(index, 'decoctionDelayTime', e.target.value)}
                                                        className="w-20 bg-zinc-700 border border-zinc-600 rounded px-2 py-1 text-white focus:outline-none focus:border-amber-500"
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {machineConfigs.length === 0 && (
                                    <div className="text-center py-8 text-gray-500 italic">
                                        No configurations available.
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-zinc-700">
                                <Button variant="ghost" onClick={() => setShowConfigModal(false)}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleFinalRegister}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                    <Save className="mr-2 h-4 w-4" />
                                    {editingMachineId ? 'Save Changes' : 'Confirm Registration'}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* QR Code Modal */}
                {showQRModal && selectedMachineForQR && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white w-full max-w-sm p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-6"
                        >
                            <div className="flex justify-between w-full items-center">
                                <h2 className="text-xl font-bold text-gray-900">Machine QR Code</h2>
                                <button onClick={() => setShowQRModal(false)} className="text-gray-500 hover:text-gray-800">
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="bg-white p-2 rounded-xl" id="qr-code-container">
                                <QRCode
                                    value={`http://localhost:3002/kiosk/${selectedMachineForQR.id}`}
                                    size={200}
                                />
                            </div>

                            <div className="w-full text-center space-y-2">
                                <p className="text-sm text-gray-500">Scan to open machine kiosk</p>
                                <div className="bg-gray-100 p-3 rounded-lg break-all text-xs font-mono text-gray-600">
                                    http://localhost:3002/kiosk/{selectedMachineForQR.id}
                                </div>
                            </div>

                            <div className="flex gap-2 w-full">
                                <Button onClick={downloadQR} className="flex-1 bg-green-600 hover:bg-green-700">
                                    Download PNG
                                </Button>
                                <Button onClick={() => setShowQRModal(false)} variant="outline" className="flex-1">
                                    Close
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
}
