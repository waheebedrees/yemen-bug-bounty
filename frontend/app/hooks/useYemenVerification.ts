/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useYemenVerification.ts
import { useAuthStore } from '@/store/authStore';
import { IdVerification } from '@/types';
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

    const handleVerifyId = async (data: IdVerification) => {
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
