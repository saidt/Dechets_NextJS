import Breadcrumb from '@/app/(DashboardLayout)/shared/breadcrumb/Breadcrumb';
import { Home_Breadcrumb, Log_Breadcrumb } from '@/lib/breadcrumb-items';
import { LOG_SHOW_TITLE } from '@/types/log-db';
import Log_Db_Show from '@/ui/admin/Log_Db_Show';

export default async function Log_Page() {

  const breadcrumbItems = [
    Home_Breadcrumb,
    Log_Breadcrumb,
    { title: LOG_SHOW_TITLE },
  ];

  return (
    <main>
      <Breadcrumb items={breadcrumbItems} />
      <Log_Db_Show />
    </main>
  );
};