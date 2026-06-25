import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { DollarSign } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';

export default function StudentFees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await base44.auth.me();
        const students = await base44.entities.Student.filter({ email: user.email });
        if (students && students[0]) {
          const feeData = await base44.entities.Fee.filter({ student_id: students[0].id });
          setFees(feeData || []);
        }
      } catch (e) {
        console.error('Failed to load fees:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const total = fees.reduce((s, f) => s + (f.amount || 0), 0);
  const paid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + (f.amount || 0), 0);
  const pending = total - paid;

  const columns = [
    { key: 'fee_type', label: 'Type', render: v => <span className="capitalize font-medium">{v}</span> },
    { key: 'amount', label: 'Amount', render: v => `$${v?.toLocaleString()}` },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v} /> },
    { key: 'due_date', label: 'Due Date', render: v => v || '—' },
    { key: 'payment_date', label: 'Paid On', render: v => v || '—' },
  ];

  return (
    <div>
      <PageHeader title="My Fees" description="View your fee records and payment status." />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold">${total.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Fees</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold text-emerald-600">${paid.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Paid</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold text-orange-600">${pending.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </div>
      </div>

      <DataTable data={fees} columns={columns} loading={loading} searchPlaceholder="Search fees..." />
    </div>
  );
}