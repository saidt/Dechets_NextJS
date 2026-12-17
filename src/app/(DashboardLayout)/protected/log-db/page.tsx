import PageContainer from "@/components/container/PageContainer";
import Log_Db_List from "@/ui/admin/Log_Db_List";
import { LOG_LIST_TITLE } from '@/types/log-db';
import { Home_Breadcrumb } from "@/lib/breadcrumb-items";
import Breadcrumb from "@/app/(DashboardLayout)/shared/breadcrumb/Breadcrumb";

const breadcrumbItems = [
  Home_Breadcrumb,
	{ title: LOG_LIST_TITLE },
];

const Log_List_Page = () => {
  return (
    <PageContainer title={ LOG_LIST_TITLE }>
      <Breadcrumb items={breadcrumbItems} />
      <Log_Db_List isModalList={false} />
    </PageContainer>
  );
};

export default Log_List_Page;