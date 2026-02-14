/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useYemenVerification.ts
import { useAuthStore } from '@/store/authStore';
import { YemenIdVerification } from '@/lib/types';

export const useYemenVerification = () => {
    const {
        yemenVerificationStatus,
        isLoading,
        error,
        verifyYemenId,
        verifyYemenPhone,
        fetchYemenVerificationStatus,
        clearError,
    } = useAuthStore();

    const handleVerifyId = async (data: YemenIdVerification) => {
        try {
            await verifyYemenId(data);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    };

    const handleVerifyPhone = async (phoneNumber: string, code?: string) => {
        try {
            await verifyYemenPhone(phoneNumber, code);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    };

    const refreshStatus = async () => {
        try {
            await fetchYemenVerificationStatus();
        } catch (error) {
            console.error('Failed to refresh verification status:', error);
        }
    };

    return {
        verificationStatus: yemenVerificationStatus,
        isLoading,
        error,
        verifyId: handleVerifyId,
        verifyPhone: handleVerifyPhone,
        refreshStatus,
        clearError,
    };
};
