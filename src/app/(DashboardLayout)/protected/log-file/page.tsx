import PageContainer from "@/components/container/PageContainer";
import Breadcrumb from "@/app/(DashboardLayout)/shared/breadcrumb/Breadcrumb";
import Log_File from "@/ui/admin/Log_File";

const BCrumb = [
  {
    to: "/",
    title: "Home",
  },
  {
    title: "Journaux",
  },
];

const Log_File_Page = () => {
  return (
    <PageContainer title="Log (fichiers)">
      <Breadcrumb items={BCrumb} />
      <Log_File />
    </PageContainer>
  );
};

export default Log_File_Page;
