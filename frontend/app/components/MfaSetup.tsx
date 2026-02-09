'use client';

import { useState } from 'react';
import { useMfa } from '@/hooks/useMfa';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Copy, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function MfaSetup() {
    const {
        mfaEnabled,
        qrCode,
        backupCodes,
        isLoading,
        error,
        enableMfa,
        verifyMfa,
        disableMfa,
        resetMfaSetup,
        clearError,
    } = useMfa();

    const [verificationCode, setVerificationCode] = useState('');
    const [disableCode, setDisableCode] = useState('');
    const [showDisableForm, setShowDisableForm] = useState(false);
    const [copiedCodes, setCopiedCodes] = useState(false);
    const [localError, setLocalError] = useState('');
    const [localSuccess, setLocalSuccess] = useState('');

    const handleEnableMfa = async () => {
        clearError();
        setLocalError('');
        const result = await enableMfa();
        if (!result.success) {
            setLocalError(result.error || 'Failed to enable MFA');
        }
    };

    const handleVerifyMfa = async () => {
        clearError();
        setLocalError('');
        setLocalSuccess('');

        if (!verificationCode || verificationCode.length !== 6) {
            setLocalError('Please enter a valid 6-digit code');
            return;
        }

        const result = await verifyMfa(verificationCode);
        if (result.success) {
            setLocalSuccess('MFA enabled successfully!');
            setVerificationCode('');
            resetMfaSetup();
        } else {
            setLocalError(result.error || 'Verification failed');
        }
    };

    const handleDisableMfa = async () => {
        clearError();
        setLocalError('');
        setLocalSuccess('');

        if (!disableCode || disableCode.length !== 6) {
            setLocalError('Please enter a valid 6-digit code');
            return;
        }

        const result = await disableMfa(disableCode);
        if (result.success) {
            setLocalSuccess('MFA disabled successfully');
            setDisableCode('');
            setShowDisableForm(false);
        } else {
            setLocalError(result.error || 'Failed to disable MFA');
        }
    };

    const copyBackupCodes = () => {
        navigator.clipboard.writeText(backupCodes.join('\n'));
        setCopiedCodes(true);
        setTimeout(() => setCopiedCodes(false), 2000);
    };

    return (
        <Card className="bg-black/40 border-red-900/50">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-500" />
                    <CardTitle className="text-red-400 font-mono">Two-Factor Authentication</CardTitle>
                </div>
                <CardDescription className="text-red-300/60 font-mono text-xs">
                    Add an extra layer of security to your account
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

                {!mfaEnabled && !qrCode && (
                    <div className="space-y-4">
                        <p className="text-red-300/80 text-sm font-mono">
                            Enable two-factor authentication to secure your account with a time-based one-time password (TOTP).
                        </p>
                        <Button
                            onClick={handleEnableMfa}
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 font-mono"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                'Enable MFA'
                            )}
                        </Button>
                    </div>
                )}

                {qrCode && (
                    <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg">
                            <Image
                                src={qrCode}
                                alt="MFA QR Code"
                                width={200}
                                height={200}
                                className="mx-auto"
                            />
                        </div>

                        <div className="space-y-2">
                            <p className="text-red-300/80 text-sm font-mono">
                                1. Scan the QR code with your authenticator app (Google Authenticator, Authy, etc.)
                            </p>
                            <p className="text-red-300/80 text-sm font-mono">
                                2. Enter the 6-digit code from your app to verify
                            </p>
                        </div>

                        {backupCodes.length > 0 && (
                            <div className="bg-red-900/10 border border-red-900/30 rounded-lg p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-red-400 font-mono text-xs">Backup Codes</Label>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={copyBackupCodes}
                                        className="text-red-400 hover:text-red-300 font-mono text-xs"
                                    >
                                        {copiedCodes ? (
                                            <>
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                Copied
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-3 h-3 mr-1" />
                                                Copy
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {backupCodes.map((code, index) => (
                                        <code key={index} className="text-red-300 text-xs bg-black/40 p-2 rounded">
                                            {code}
                                        </code>
                                    ))}
                                </div>
                                <p className="text-red-300/60 text-xs font-mono">
                                    Save these codes in a safe place. You can use them to access your account if you lose your device.
                                </p>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="verificationCode" className="text-red-400 font-mono text-xs">
                                Verification Code
                            </Label>
                            <Input
                                id="verificationCode"
                                type="text"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000000"
                                maxLength={6}
                                className="bg-black/40 border-red-900/50 text-red-200 font-mono text-center text-lg tracking-widest"
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleVerifyMfa}
                                disabled={isLoading || verificationCode.length !== 6}
                                className="flex-1 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 font-mono"
                            >
                                Verify & Enable
                            </Button>
                            <Button
                                onClick={resetMfaSetup}
                                variant="outline"
                                className="border-red-900/50 text-red-400 hover:bg-red-900/20 font-mono"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}

                {mfaEnabled && !showDisableForm && (
                    <div className="space-y-4">
                        <Alert className="bg-green-900/20 border-green-500/50">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <AlertDescription className="text-green-200 text-xs font-mono">
                                Two-factor authentication is enabled on your account
                            </AlertDescription>
                        </Alert>
                        <Button
                            onClick={() => setShowDisableForm(true)}
                            variant="outline"
                            className="w-full border-red-900/50 text-red-400 hover:bg-red-900/20 font-mono"
                        >
                            Disable MFA
                        </Button>
                    </div>
                )}

                {mfaEnabled && showDisableForm && (
                    <div className="space-y-4">
                        <Alert className="bg-red-900/20 border-red-500/50">
                            <AlertCircle className="h-4 w-4 text-red-500" />
                            <AlertDescription className="text-red-200 text-xs font-mono">
                                Disabling MFA will make your account less secure
                            </AlertDescription>
                        </Alert>

                        <div className="space-y-2">
                            <Label htmlFor="disableCode" className="text-red-400 font-mono text-xs">
                                Enter your current MFA code to disable
                            </Label>
                            <Input
                                id="disableCode"
                                type="text"
                                value={disableCode}
                                onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000000"
                                maxLength={6}
                                className="bg-black/40 border-red-900/50 text-red-200 font-mono text-center text-lg tracking-widest"
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleDisableMfa}
                                disabled={isLoading || disableCode.length !== 6}
                                variant="destructive"
                                className="flex-1 font-mono"
                            >
                                Disable MFA
                            </Button>
                            <Button
                                onClick={() => {
                                    setShowDisableForm(false);
                                    setDisableCode('');
                                }}
                                variant="outline"
                                className="border-red-900/50 text-red-400 hover:bg-red-900/20 font-mono"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
