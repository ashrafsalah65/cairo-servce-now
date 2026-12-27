export type JobTitle =
  | 'Employee'
  | 'Department Head'
  | 'Division Manager'
  | 'General Manager'
  | 'Sector Head'
  | 'Direct to Company President';

export type WorkLocation =
  | 'Building 1'
  | 'Building 2'
  | 'Building 3'
  | 'Terminal 3'
  | 'Terminal 4'
  | 'Seasonal Terminal';

export type FlightType =
  | 'International'
  | 'Domestic'
  | 'Tourism'
  | 'Umrah'
  | 'Hajj'
  | 'Special Mission';

export type TripStatus =
  | 'Scheduled'
  | 'In Progress'
  | 'Delayed'
  | 'Completed'
  | 'Cancelled';

export type Language = 'en' | 'ar';

export interface UserAccount {
  id: string;
  name: string;
  jobTitle: JobTitle;
  workLocation: WorkLocation;
  primaryPhone: string;
  secondaryPhone: string;
  landline: string;
  password: string;
  securityStatement: string;
  shiftSchedule: string;
  shiftStart: string;
  shiftEnd: string;
  dutyDate?: string;
  vacationTotal: number;
  vacationUsed: number;
  avatarEmoji: string;
  online: boolean;
  birthday?: string;
}

export interface TripRecord {
  id: string;
  date: string; // YYYY-MM-DD
  customerName: string;
  customerPhone: string;
  flightNumber: string;
  airline: string;
  destination: string;
  origin: string;
  flightType: FlightType;
  staffId: string;
  staffName: string;
  departureTime: string; // HH:MM
  gate: string;
  status: TripStatus;
  serviceSummary: string;
  notes: string;
  reminderSent: boolean;
  whatsappNotified: boolean;
  cancelledBy?: string;
  cancelledAt?: string;
  delayReason?: string;
  elderlyAssist?: boolean;
  ambulanceRequested?: boolean;
}

export interface PostponementRequest {
  id: string;
  tripId?: string;
  flightNumber: string;
  airline: string;
  customerName: string;
  customerPhone: string;
  reason: string;
  requestedBy: 'Airline' | 'Client';
  createdAt: string;
  status: 'Pending' | 'Cancelled' | 'Rejected';
  resolvedByManager?: string;
  resolvedAt?: string;
}

export interface ShiftTask {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'Regular' | 'Call-Out' | 'Non-Working Day' | 'Public Holiday' | 'Emergency';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  notes: string;
  completed: boolean;
  assignedBy: string;
  sentToSupervisor: boolean;
  supervisorName?: string;
  sentAt?: string;
}

export interface ChatMessage {
  id: string;
  channelId: string; // 'group:<id>' | 'dm:<id1>_<id2>' | 'mgmt:<id>' | 'rapid'
  senderId: string;
  senderName: string;
  senderPhone: string;
  text: string;
  timestamp: string;
  isUrgent?: boolean;
  attachmentType?: 'image' | 'article';
  attachmentTitle?: string;
  attachmentData?: string; // base64 image or article content
}

export interface ChatGroup {
  id: string;
  name: string;
  memberIds: string[]; // max 10
  createdBy: string;
  description: string;
}

export interface VacationRequest {
  id: string;
  userId: string;
  userName: string;
  startDate: string;
  endDate: string;
  days: number;
  type: 'Annual' | 'Sick' | 'Emergency' | 'Official Holiday';
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewedBy?: string;
}

export interface ColleagueUpdateRequest {
  id: string;
  colleagueId: string;
  colleagueName: string;
  requestedBy: string;
  field: string;
  newValue: string;
  status: 'Pending' | 'Applied';
  createdAt: string;
}

export interface Greeting {
  id: string;
  fromName: string;
  toName: string;
  occasion: 'Birthday' | 'Eid Al-Fitr' | 'Eid Al-Adha' | 'Ramadan' | 'New Year' | 'Work Anniversary' | 'Official Holiday';
  message: string;
  emojis: string;
  timestamp: string;
}

export interface BankDirectoryItem {
  id: string;
  name: string;
  arabicName: string;
  phone: string;
  hotline: string;
  airportBranch: string;
  hours: string;
  whatsapp?: string;
}

export interface SpecialServiceRequest {
  id: string;
  serviceType: 'Elderly Assistance' | 'Ambulance';
  passengerName: string;
  flightNumber: string;
  location: string;
  phone: string;
  details: string;
  priority: 'Standard' | 'Urgent' | 'Critical';
  status: 'Requested' | 'Dispatched' | 'Completed';
  createdAt: string;
  createdBy: string;
}

export interface MissingDataEntry {
  id: string;
  category: 'Flight' | 'Client' | 'Facility' | 'Bank' | 'Staff' | 'Other';
  title: string;
  reference: string;
  phone: string;
  details: string;
  createdBy: string;
  createdAt: string;
}

export interface TrackedFlight {
  id: string;
  flightNumber: string;
  airline: string;
  originCode: string;
  originCity: string;
  destCode: string;
  destCity: string;
  progress: number; // 0 to 100
  altitudeFt: number;
  speedKts: number;
  eta: string;
  status: 'On Time' | 'Boarding' | 'In Flight' | 'Delayed' | 'Landed';
  gate: string;
  aircraft: string;
}

export type ActiveTab = 'trips' | 'tasks' | 'comms' | 'people' | 'services';
