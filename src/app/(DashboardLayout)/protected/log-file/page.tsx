import PageContainer from "@/components/container/PageContainer";
import Breadcrumb from "@/app/(DashboardLayout)/shared/breadcrumb/Breadcrumb";
import Admin_Logs from "@/ui/admin/Admin_Logs";

const BCrumb = [
  {
    to: "/",
    title: "Home",
  },
  {
    title: "Journaux",
  },
];

const Admin_Logs_Page = () => {
  return (
    <PageContainer title="Journaux">
      <Breadcrumb items={BCrumb} />
      <Admin_Logs />
    </PageContainer>
  );
};

export default Admin_Logs_Page;
