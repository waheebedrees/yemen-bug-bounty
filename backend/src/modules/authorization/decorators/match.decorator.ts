import { SetMetadata } from '@nestjs/common';

export const MATCH_KEY = 'match';
export const Match = (mode: 'AND' | 'OR') => SetMetadata(MATCH_KEY, mode);
