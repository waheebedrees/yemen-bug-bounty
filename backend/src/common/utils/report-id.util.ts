
/**
 * Generates a unique report ID in format YBB-YYYY-XXXXX
 * @param createdAt Date of creation
 * @param sequence Sequential number for the year
 */
export function generateReportId(createdAt: Date, sequence: number): string {
  const year = createdAt.getFullYear();
  const paddedSequence = sequence.toString().padStart(5, '0');
  return `YBB-${year}-${paddedSequence}`;
}


