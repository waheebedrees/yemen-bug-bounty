'use client';

import { useState } from 'react';
import { useYemenVerification } from '@/hooks/useYemenVerification';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MapPin, Phone, CheckCircle, AlertCircle, Loader2, Clock } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const YEMEN_GOVERNORATES = [
    'Sana\'a', 'Aden', 'Taiz', 'Hodeidah', 'Ibb', 'Dhamar', 'Al Hudaydah',
    'Hajjah', 'Amran', 'Sa\'dah', 'Marib', 'Al Jawf', 'Al Bayda', 'Shabwah',
    'Hadramaut', 'Al Mahrah', 'Lahij', 'Abyan', 'Al Dhale\'e', 'Raymah', 'Socotra'
];

export default function YemenVerification() {
    const {
        verificationStatus,
        isLoading,
        error,
        verifyId,
        verifyPhone,
        refreshStatus,
        clearError,
    } = useYemenVerification();

    const [idData, setIdData] = useState({
        nationalId: '',
        governorate: '',
        idExpiryDate: '',
        verificationType: 'national_id' as 'national_id' | 'passport',
    });

    const [phoneData, setPhoneData] = useState({
        phoneNumber: '+967',
        verificationCode: '',
    });

    const [phoneSent, setPhoneSent] = useState(false);
    const [localError, setLocalError] = useState('');
    const [localSuccess, setLocalSuccess] = useState('');

    const handleIdVerification = async () => {
        clearError();
        setLocalError('');
        setLocalSuccess('');

        if (!idData.nationalId || !idData.governorate || !idData.idExpiryDate) {
            setLocalError('Please fill in all fields');
            return;
        }

        const result = await verifyId(idData);
        if (result.success) {
            setLocalSuccess('ID verification submitted successfully! Please wait for approval.');
            setIdData({
                nationalId: '',
                governorate: '',
                idExpiryDate: '',
                verificationType: 'national_id',
            });
        } else {
            setLocalError(result.error || 'ID verification failed');
        }
    };

    const handlePhoneVerification = async () => {
        clearError();
        setLocalError('');
        setLocalSuccess('');

        if (!phoneData.phoneNumber || phoneData.phoneNumber.length < 13) {
            setLocalError('Please enter a valid Yemeni phone number');
            return;
        }

        if (!phoneSent) {
            // Send verification code
            const result = await verifyPhone(phoneData.phoneNumber);
            if (result.success) {
                setPhoneSent(true);
                setLocalSuccess('Verification code sent to your phone');
            } else {
                setLocalError(result.error || 'Failed to send verification code');
            }
        } else {
            // Verify code
            if (!phoneData.verificationCode || phoneData.verificationCode.length !== 6) {
                setLocalError('Please enter a valid 6-digit code');
                return;
            }

            const result = await verifyPhone(phoneData.phoneNumber, phoneData.verificationCode);
            if (result.success) {
                setLocalSuccess('Phone verified successfully!');
                setPhoneData({ phoneNumber: '+967', verificationCode: '' });
                setPhoneSent(false);
            } else {
                setLocalError(result.error || 'Phone verification failed');
            }
        }
    };

    const getStatusBadge = (verified: boolean, status?: string) => {
        if (verified) {
            return (
                <div className="flex items-center gap-1 text-green-500 text-xs font-mono">
                    <CheckCircle className="w-4 h-4" />
                    Verified
                </div>
            );
        }
        if (status === 'pending') {
            return (
                <div className="flex items-center gap-1 text-yellow-500 text-xs font-mono">
                    <Clock className="w-4 h-4" />
                    Pending
                </div>
            );
        }
        return (
            <div className="flex items-center gap-1 text-red-500 text-xs font-mono">
                <AlertCircle className="w-4 h-4" />
                Not Verified
            </div>
        );
    };

    return (
        <Card className="bg-black/40 border-red-900/50">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-red-500" />
                    <CardTitle className="text-red-400 font-mono">Yemen Verification</CardTitle>
                </div>
                <CardDescription className="text-red-300/60 font-mono text-xs">
                    Verify your Yemeni identity and phone number
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {(error || localError) && (
                    <Alert className="bg-red-900/20 border-red-500/50">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <AlertDescription className="text-red-200 text-xs font-mono">
                            {error || localError}
                        </AlertDescription>
                    </Alert>
                )}

                {localSuccess && (
                    <Alert className="bg-green-900/20 border-green-500/50">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <AlertDescription className="text-green-200 text-xs font-mono">
                            {localSuccess}
                        </AlertDescription>
                    </Alert>
                )}

                {verificationStatus && (
                    <div className="bg-red-900/10 border border-red-900/30 rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-red-400 font-mono text-sm">ID Verification:</span>
                            {getStatusBadge(verificationStatus.idVerified, verificationStatus.status)}
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-red-400 font-mono text-sm">Phone Verification:</span>
                            {getStatusBadge(verificationStatus.phoneVerified)}
                        </div>
                        {verificationStatus.governorate && (
                            <div className="flex items-center justify-between">
                                <span className="text-red-400 font-mono text-sm">Governorate:</span>
                                <span className="text-red-300 font-mono text-sm">{verificationStatus.governorate}</span>
                            </div>
                        )}
                    </div>
                )}

                <Tabs defaultValue="id" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 bg-black/40 border border-red-900/50">
                        <TabsTrigger value="id" className="data-[state=active]:bg-red-900/40 data-[state=active]:text-red-400 font-mono text-xs">
                            ID Verification
                        </TabsTrigger>
                        <TabsTrigger value="phone" className="data-[state=active]:bg-red-900/40 data-[state=active]:text-red-400 font-mono text-xs">
                            Phone Verification
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="id" className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="verificationType" className="text-red-400 font-mono text-xs">
                                Verification Type
                            </Label>
                            <Select
                                value={idData.verificationType}
                                onValueChange={(value) => setIdData({ ...idData, verificationType: value as 'national_id' | 'passport' })}
                            >
                                <SelectTrigger className="bg-black/40 border-red-900/50 text-red-200 font-mono">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-black/90 border-red-900/50">
                                    <SelectItem value="national_id" className="text-red-200 font-mono">National ID</SelectItem>
                                    <SelectItem value="passport" className="text-red-200 font-mono">Passport</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="nationalId" className="text-red-400 font-mono text-xs">
                                {idData.verificationType === 'national_id' ? 'National ID Number' : 'Passport Number'}
                            </Label>
                            <Input
                                id="nationalId"
                                type="text"
                                value={idData.nationalId}
                                onChange={(e) => setIdData({ ...idData, nationalId: e.target.value })}
                                placeholder="Enter ID number"
                                className="bg-black/40 border-red-900/50 text-red-200 font-mono"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="governorate" className="text-red-400 font-mono text-xs">
                                Governorate
                            </Label>
                            <Select
                                value={idData.governorate}
                                onValueChange={(value) => setIdData({ ...idData, governorate: value })}
                            >
                                <SelectTrigger className="bg-black/40 border-red-900/50 text-red-200 font-mono">
                                    <SelectValue placeholder="Select governorate" />
                                </SelectTrigger>
                                <SelectContent className="bg-black/90 border-red-900/50 max-h-60">
                                    {YEMEN_GOVERNORATES.map((gov) => (
                                        <SelectItem key={gov} value={gov} className="text-red-200 font-mono">
                                            {gov}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="idExpiryDate" className="text-red-400 font-mono text-xs">
                                ID Expiry Date
                            </Label>
                            <Input
                                id="idExpiryDate"
                                type="date"
                                value={idData.idExpiryDate}
                                onChange={(e) => setIdData({ ...idData, idExpiryDate: e.target.value })}
                                className="bg-black/40 border-red-900/50 text-red-200 font-mono"
                            />
                        </div>

                        <Button
                            onClick={handleIdVerification}
                            disabled={isLoading || verificationStatus?.idVerified}
                            className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 font-mono"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : verificationStatus?.idVerified ? (
                                'Already Verified'
                            ) : (
                                'Submit for Verification'
                            )}
                        </Button>
                    </TabsContent>

                    <TabsContent value="phone" className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber" className="text-red-400 font-mono text-xs">
                                Yemeni Phone Number
                            </Label>
                            <Input
                                id="phoneNumber"
                                type="tel"
                                value={phoneData.phoneNumber}
                                onChange={(e) => setPhoneData({ ...phoneData, phoneNumber: e.target.value })}
                                placeholder="+967XXXXXXXXX"
                                className="bg-black/40 border-red-900/50 text-red-200 font-mono"
                                disabled={phoneSent}
                            />
                            <p className="text-red-300/60 text-xs font-mono">
                                Format: +967 followed by 9 digits
                            </p>
                        </div>

                        {phoneSent && (
                            <div className="space-y-2">
                                <Label htmlFor="verificationCode" className="text-red-400 font-mono text-xs">
                                    Verification Code
                                </Label>
                                <Input
                                    id="verificationCode"
                                    type="text"
                                    value={phoneData.verificationCode}
                                    onChange={(e) => setPhoneData({ ...phoneData, verificationCode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                                    placeholder="000000"
                                    maxLength={6}
                                    className="bg-black/40 border-red-900/50 text-red-200 font-mono text-center text-lg tracking-widest"
                                />
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button
                                onClick={handlePhoneVerification}
                                disabled={isLoading || verificationStatus?.phoneVerified}
                                className="flex-1 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 font-mono"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : verificationStatus?.phoneVerified ? (
                                    'Already Verified'
                                ) : phoneSent ? (
                                    'Verify Code'
                                ) : (
                                    'Send Code'
                                )}
                            </Button>
                            {phoneSent && (
                                <Button
                                    onClick={() => {
                                        setPhoneSent(false);
                                        setPhoneData({ ...phoneData, verificationCode: '' });
                                    }}
                                    variant="outline"
                                    className="border-red-900/50 text-red-400 hover:bg-red-900/20 font-mono"
                                >
                                    Cancel
                                </Button>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
