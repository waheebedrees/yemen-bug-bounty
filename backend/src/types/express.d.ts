import { Request } from 'express';
// Extend the Express Request interface
declare global {
  namespace Express {
    export interface Request {
      user?: any; // Replace 'any' with your User type
      session?: any; // Replace 'any' with your Session type
      mfaPayload: {
        sup: string;
      };
    }
  }
}
