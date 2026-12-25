import * as XLSX from 'xlsx';
import { formatDate } from './formatters';

function toExportRow(buyer) {
  return {
    'Company Name': buyer.companyName || '',
    Country: buyer.country || '',
    'Contact Person': buyer.contactPerson || '',
    'Business Email': buyer.email || '',
    Phone: buyer.phone || '',
    Website: buyer.website || '',
    Industry: buyer.industry || '',
    'Company Type': buyer.companyType || '',
    'Recruitment Type': buyer.recruitmentType || '',
    'Data Source': buyer.source || '',
    'Source Detail': buyer.sourceDetail || '',
    'Verification Status': buyer.verificationStatus || '',
    'Record Label': buyer.isSampleData ? 'Sample Demonstration Data' : 'User Entered Record',
    'Company Description': buyer.companyDescription || '',
    'Date Added': formatDate(buyer.createdAt),
    'Last Updated': formatDate(buyer.updatedAt),
  };
}

function getTimestampSuffix() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function exportBuyersToExcel(buyers, filenamePrefix = 'global-buyers-report') {
  if (!buyers || buyers.length === 0) {
    throw new Error('No buyer records available to export.');
  }

  const rows = buyers.map(toExportRow);
  const workbook = XLSX.utils.book_new();

  // Main buyers sheet
  const dataSheet = XLSX.utils.json_to_sheet(rows);
  dataSheet['!cols'] = [
    { wch: 30 },
    { wch: 18 },
    { wch: 22 },
    { wch: 32 },
    { wch: 18 },
    { wch: 30 },
    { wch: 26 },
    { wch: 18 },
    { wch: 24 },
    { wch: 12 },
    { wch: 28 },
    { wch: 20 },
    { wch: 24 },
    { wch: 44 },
    { wch: 14 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(workbook, dataSheet, 'Buyers');

  // Summary sheet
  const countries = new Set(buyers.map((b) => b.country).filter(Boolean));
  const verifiedCount = buyers.filter((b) => b.verificationStatus === 'Verified (Demo)').length;
  const pendingCount = buyers.filter((b) => b.verificationStatus === 'Pending Verification').length;
  const apiCount = buyers.filter((b) => b.source === 'API').length;
  const manualCount = buyers.filter((b) => b.source === 'Manual').length;

  const summaryRows = [
    { Metric: 'Report Title', Value: 'Global Buyer Research & Management Dashboard' },
    { Metric: 'Generated On', Value: new Date().toLocaleString('en-US') },
    { Metric: 'Data Notice', Value: 'Includes sample/demonstration records for evaluation.' },
    { Metric: 'Total Exported Buyers', Value: buyers.length },
    { Metric: 'Countries Covered', Value: countries.size },
    { Metric: 'Verified (Demo)', Value: verifiedCount },
    { Metric: 'Pending Verification', Value: pendingCount },
    { Metric: 'API-Imported Records', Value: apiCount },
    { Metric: 'Manually Added Records', Value: manualCount },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 26 }, { wch: 52 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  const filename = `${filenamePrefix}-${getTimestampSuffix()}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return filename;
}

export function exportBuyersToCSV(buyers, filenamePrefix = 'global-buyers-report') {
  if (!buyers || buyers.length === 0) {
    throw new Error('No buyer records available to export.');
  }

  const rows = buyers.map(toExportRow);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const filename = `${filenamePrefix}-${getTimestampSuffix()}.csv`;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
}

export function exportJsonBackup(data, filenamePrefix = 'global-buyer-backup') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const filename = `${filenamePrefix}-${getTimestampSuffix()}.json`;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
}
