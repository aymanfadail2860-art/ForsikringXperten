export type Role = "admin" | "advisor" | "viewer";

export type Staff = {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  is_demo?: boolean;
};

export type StaffRow = Staff & {
  is_active: boolean;
  invited_at: string | null;
  deactivated_at: string | null;
  created_at: string;
};

export type LeadStatus =
  | "new"
  | "attempted_contact"
  | "contacted"
  | "qualified"
  | "follow_up"
  | "meeting_booked"
  | "meeting_held"
  | "proposal"
  | "won"
  | "lost";

export type LeadCard = {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  lead_type: "privat" | "erhverv";
  status: LeadStatus;
  form_source: string | null;
  next_follow_up_at: string | null;
  next_action: string | null;
  assigned_to: string | null;
  owner_name: string | null;
  company_name: string | null;
  utm_campaign: string | null;
  channel: string;
  contact_attempts: number;
  is_demo: boolean;
};

export type QueueItem = {
  id: string;
  created_at: string;
  lead_type: "privat" | "erhverv";
  form_source: string | null;
  first_name: string;
  company_name: string | null;
  selected_products: string[];
  utm_source: string | null;
  utm_campaign: string | null;
  channel: string;
  score: number;
  temperature: string;
  is_demo: boolean;
};

export type Meeting = {
  id: string;
  starts_at: string;
  ends_at?: string;
  type: "phone" | "video" | "physical";
  status?: string;
  location?: string | null;
  lead: LeadCard;
  advisor_name?: string | null;
};

export type Workday = {
  now: string;
  day_start: string;
  day_end: string;
  scope: "me" | "team";
  overdue: LeadCard[];
  today: LeadCard[];
  meetings: Meeting[];
  meetings_without_outcome: Meeting[];
  no_next_step: LeadCard[];
  queue: QueueItem[];
  team: { id: string; name: string; role: Role; open: number; overdue: number; today: number }[] | null;
};

export type LeadRow = {
  id: string;
  created_at: string;
  lead_type: "privat" | "erhverv";
  status: LeadStatus;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  industry: string | null;
  employees_range: string | null;
  current_provider: string | null;
  selected_products: string[];
  primary_goal: string | null;
  preferred_contact_method: string | null;
  comment: string | null;
  score: number;
  temperature: string;
  assigned_to: string | null;
  next_follow_up_at: string | null;
  next_action: string | null;
  last_contacted_at: string | null;
  contact_attempts: number;
  source: string | null;
  landing_page: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  gclid: string | null;
  fbclid: string | null;
  msclkid: string | null;
  form_source: string | null;
  submission_id: string | null;
  form_answers: Record<string, unknown>;
  calculator_estimate: { low_dkk?: number; high_dkk?: number; per?: string } | null;
  claimed_at: string | null;
  first_attempt_at: string | null;
  first_contact_at: string | null;
  meeting_held_at: string | null;
  proposal_at: string | null;
  won_at: string | null;
  lost_at: string | null;
  lost_reason: string | null;
  won_premium_dkk: number | null;
  won_commission_dkk: number | null;
  is_demo: boolean;
};

export type LeadEvent = {
  id: number;
  created_at: string;
  type: string;
  payload: Record<string, unknown>;
  actor: string | null;
};

export type LeadNote = { id: string; created_at: string; body: string; author: string | null };

export type Appointment = {
  id: string;
  starts_at: string;
  ends_at: string;
  type: "phone" | "video" | "physical";
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  location: string | null;
  notes: string | null;
  advisor: string | null;
};

export type RelatedLead = {
  id: string;
  created_at: string;
  form_source: string | null;
  lead_type: "privat" | "erhverv";
  status: LeadStatus;
  first_name: string;
  owner_name: string | null;
  matched_on: string;
  can_open: boolean;
};

export type LeadDetail = {
  lead: LeadRow;
  channel: string;
  owner: { id: string; name: string } | null;
  company: { name: string; cvr: string | null; industry: string | null; employee_range: string | null } | null;
  consent: { created_at: string; text: string } | null;
  notes: LeadNote[];
  events: LeadEvent[];
  appointments: Appointment[];
  related: RelatedLead[];
};

export type ReportRow = {
  dim: "total" | "segment" | "form_source" | "channel" | "campaign" | "advisor";
  key: string;
  leads: number;
  attempted: number;
  contacted: number;
  meetings_held: number;
  proposals: number;
  won: number;
  lost: number;
  premium_dkk: number;
  commission_dkk: number;
  median_minutes_to_attempt: number | null;
  avg_minutes_to_attempt: number | null;
};
