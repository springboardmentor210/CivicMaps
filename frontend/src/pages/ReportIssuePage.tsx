import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import ReportIssueForm from '../components/issues/ReportIssueForm';
import DashboardLayout from '../layouts/DashboardLayout';

export default function ReportIssuePage() {
  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <PageHeader
          title="Report an Issue"
          subtitle="Pin the location on the map, add a clear description, select the issue priority, and attach a photo of the damage."
          actions={
            <Link
              to="/issues"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Browse Community Issues</span>
            </Link>
          }
        />

        <ReportIssueForm />
      </div>
    </DashboardLayout>
  );
}
