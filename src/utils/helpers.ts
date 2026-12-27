import * as XLSX from 'xlsx';
import type {
  JobTitle,
  TripRecord,
  ShiftTask,
  SpecialServiceRequest,
  PostponementRequest,
} from '../types';

export const MANAGER_TITLES: JobTitle[] = [
  'Department Head',
  'Division Manager',
  'General Manager',
  'Sector Head',
  'Direct to Company President',
];

export const isManagerRole = (title?: JobTitle): boolean => {
  if (!title) return false;
  return MANAGER_TITLES.includes(title);
};

export const JOB_TITLES: JobTitle[] = [
  'Employee',
  'Department Head',
  'Division Manager',
  'General Manager',
  'Sector Head',
  'Direct to Company President',
];

export const WORK_LOCATIONS = [
  'Building 1',
  'Building 2',
  'Building 3',
  'Terminal 3',
  'Terminal 4',
  'Seasonal Terminal',
] as const;

export const FLIGHT_TYPES = [
  'International',
  'Domestic',
  'Tourism',
  'Umrah',
  'Hajj',
  'Special Mission',
] as const;

export const todayISO = (): string => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

export const formatPhoneForWa = (phone: string): string => {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return `2${digits}`;
  if (digits.length === 10 && digits.startsWith('1')) return `20${digits}`;
  return digits;
};

export const buildWhatsAppUrl = (phone: string, message: string): string => {
  const num = formatPhoneForWa(phone);
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
};

export const exportTripsToExcel = (trips: TripRecord[], filename: string): void => {
  const rows = trips.map((t) => ({
    'Trip ID': t.id,
    Date: t.date,
    'Customer Name': t.customerName,
    'Customer Phone': t.customerPhone,
    Airline: t.airline,
    'Flight Number': t.flightNumber,
    'Flight Type': t.flightType,
    Origin: t.origin,
    Destination: t.destination,
    'Departure Time': t.departureTime,
    Gate: t.gate,
    'Staff Member': t.staffName,
    Status: t.status,
    'Delay Reason': t.delayReason || '',
    'Cancelled By': t.cancelledBy || '',
    'Cancelled Date': t.cancelledAt || '',
    'Service Summary': t.serviceSummary,
    Notes: t.notes,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'CairoServce Trips');
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
};

export const printHtmlDocument = (title: string, htmlBody: string): void => {
  const win = window.open('', '_blank', 'width=860,height=700');
  if (!win) {
    window.print();
    return;
  }
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Cairo', Arial, sans-serif; color: #0f172a; padding: 28px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #003B73; padding-bottom: 12px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; color: #003B73; }
    .sub { font-size: 12px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f0f7ff; color: #003B73; font-weight: 700; }
    .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; margin-bottom: 14px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
    .val { font-size: 14px; font-weight: 700; color: #0f172a; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; background: #e0effe; color: #003B73; }
    .footer { margin-top: 28px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">✈️ CairoServce Now</div>
      <div class="sub">Cairo International Airport — Customer Service Operations</div>
    </div>
    <div style="text-align:right">
      <div style="font-weight:700;color:#003B73">${title}</div>
      <div class="sub">Printed: ${new Date().toLocaleString()}</div>
    </div>
  </div>
  ${htmlBody}
  <div class="footer">
    <span>Developed by Ashraf Salah</span>
    <span>CairoServce Now Official Manifest</span>
  </div>
  <script>window.onload = function(){ window.print(); }</script>
</body>
</html>`);
  win.document.close();
};

export const generateShiftSummary = (params: {
  employeeName: string;
  shiftNumber: string;
  shiftStart: string;
  shiftEnd: string;
  date: string;
  trips: TripRecord[];
  tasks: ShiftTask[];
  postponements: PostponementRequest[];
  services: SpecialServiceRequest[];
}) => {
  const dayTrips = params.trips.filter((t) => t.date === params.date);
  const completed = dayTrips.filter((t) => t.status === 'Completed');
  const delayed = dayTrips.filter((t) => t.status === 'Delayed');
  const cancelled = dayTrips.filter((t) => t.status === 'Cancelled');
  const active = dayTrips.filter((t) => t.status === 'Scheduled' || t.status === 'In Progress');
  const dayTasks = params.tasks.filter((t) => t.date === params.date);
  const callOuts = dayTasks.filter((t) => t.type !== 'Regular');
  const pendingPost = params.postponements.filter((p) => p.status === 'Pending');
  const elderlyCount = params.services.filter((s) => s.serviceType === 'Elderly Assistance').length;
  const ambulanceCount = params.services.filter((s) => s.serviceType === 'Ambulance').length;

  const byType: Record<string, number> = {};
  dayTrips.forEach((t) => {
    byType[t.flightType] = (byType[t.flightType] || 0) + 1;
  });
  const topType = Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  const highlights: string[] = [
    `Handled ${dayTrips.length} trip(s) during the 12-hour window (${params.shiftStart} – ${params.shiftEnd}).`,
    `${completed.length} completed, ${active.length} active/upcoming, ${delayed.length} delayed, and ${cancelled.length} cancelled.`,
    `Most frequent flight type: ${topType}.`,
    `Tasks logged: ${dayTasks.length} (${dayTasks.filter((t) => t.completed).length} done, ${callOuts.length} call-out/holiday/off-hours).`,
  ];

  if (pendingPost.length > 0) {
    highlights.push(`⚠️ ${pendingPost.length} postponement request(s) still await manager approval.`);
  }
  if (elderlyCount > 0 || ambulanceCount > 0) {
    highlights.push(`🏥 Special services logged: ${elderlyCount} elderly assist, ${ambulanceCount} ambulance request(s).`);
  }
  if (delayed.length > 0) {
    highlights.push(
      `Delayed flights requiring follow-up: ${delayed.map((d) => `${d.flightNumber} (${d.customerName})`).join(', ')}.`
    );
  }

  return {
    totalTrips: dayTrips.length,
    completed: completed.length,
    active: active.length,
    delayed: delayed.length,
    cancelled: cancelled.length,
    tasksDone: dayTasks.filter((t) => t.completed).length,
    tasksTotal: dayTasks.length,
    callOuts: callOuts.length,
    pendingPostponements: pendingPost.length,
    elderlyCount,
    ambulanceCount,
    topType,
    highlights,
    handoffNote:
      active.length > 0 || delayed.length > 0 || pendingPost.length > 0
        ? `Hand off ${active.length} active trip(s), ${delayed.length} delayed flight(s), and ${pendingPost.length} pending cancellation request(s) to the incoming shift team.`
        : `All shift trips and requests are cleanly closed. Ready for smooth handover to the next shift.`,
  };
};
