import api from './api';
import type { CertificateCheck } from '../types';

export const certificateService = {
  // Check certificate eligibility
  async checkEligibility(courseId: string): Promise<CertificateCheck> {
    const response = await api.get(`/certificates/${courseId}/check`);
    return response.data;
  },

  // Download certificate
  async downloadCertificate(courseId: string): Promise<Blob> {
    const response = await api.get(`/certificates/${courseId}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};
