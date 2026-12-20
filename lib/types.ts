export interface Profile { id: string; email: string | null; full_name: string | null; company: string | null; currency: string; plan: string; plan_status: string; stripe_customer_id: string | null }
export interface Customer { id: string; name: string; email: string | null; company: string | null; notes: string | null; created_at: string }
export interface Deal {
  id: string; customer_id: string | null; name: string; description: string | null; total_value: number; currency: string;
  start_date: string; end_date: string; billing_frequency: 'one_time' | 'monthly' | 'quarterly' | 'annual' | 'milestone';
  payment_terms_days: number; status: 'draft' | 'active' | 'completed' | 'cancelled'; contract_path: string | null; ai_extracted: unknown; created_at: string;
}
export interface Invoice {
  id: string; deal_id: string | null; customer_id: string | null; number: string; description: string | null; issue_date: string; due_date: string;
  period_start: string | null; period_end: string | null; amount: number; status: 'draft' | 'sent' | 'paid' | 'void'; sent_at: string | null; paid_at: string | null; created_at: string;
}
export interface Notification { id: string; title: string; body: string | null; read: boolean; created_at: string }
