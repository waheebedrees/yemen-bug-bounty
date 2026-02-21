/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useMfa.ts
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

export const useMfa = () => {
    const {
        mfaEnabled,
        mfaSetupData,
        isLoading,
        error,
        enableMfa,
        disableMfa,
        verifyMfa,
        clearError,
    } = useAuthStore();

    const [qrCode, setQrCode] = useState<string | null>(null);
    const [backupCodes, setBackupCodes] = useState<string[]>([]);

    const handleEnableMfa = async () => {
        try {
            const data = await enableMfa();
            setQrCode(data.qrCode);
            setBackupCodes(data.backupCodes);
            return { success: true, data };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    };

    const handleVerifyMfa = async (code: string) => {
        try {
            await verifyMfa(code);
            setQrCode(null);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    };

    const handleDisableMfa = async (code: string) => {
        try {
            await disableMfa(code);
            setQrCode(null);
            setBackupCodes([]);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    };

    const resetMfaSetup = () => {
        setQrCode(null);
        setBackupCodes([]);
        clearError();
    };

    return {
        mfaEnabled,
        mfaSetupData,
        qrCode,
        backupCodes,
        isLoading,
        error,
        enableMfa: handleEnableMfa,
        verifyMfa: handleVerifyMfa,
        disableMfa: handleDisableMfa,
        resetMfaSetup,
        clearError,
    };
};
