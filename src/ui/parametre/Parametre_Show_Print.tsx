import { getResponseData } from '@/lib/html';
import { ReportDetail, ReportLayout, ReportList } from '@/components/pdf/ReportComponent';
import { downloadPdf } from '@/components/pdf/pdfService';
import { MAX_ALL_DATA_SIZE } from '@/lib/consts';
import { fetchAllData } from '@/lib/fetchData';
import { TableState } from '@/lib/types';
import { parametre_Columns, PARAMETRE_FETCH_URL, Parametre_Type } from '@/types/parametre';
import { PARAMETRE_LIGNE_CHILD_URL, parametre_Ligne_Columns, Parametre_Ligne_Type } from '@/types/parametre-ligne';
import { idToUrl } from "@/lib/urlId";

export async function Parametre_Show_Print(
  data: Parametre_Type, 
  hasLigneRole: boolean,
  userId?: string,
): Promise<void> {

  const title = 'Paramètres'
  const parametre_Ligne_TableState: TableState<Parametre_Ligne_Type> = {
    page: 0,
    pageSize: MAX_ALL_DATA_SIZE,
    sort: { field: 'code', direction: 'asc' },
    filter: { parametre_rubrique: String(data.rubrique) },
    quickSearch: ''
  }
  // Child lines are only loaded with the child role (the API would refuse them anyway)
  let parametre_Ligne_Data: Parametre_Ligne_Type[] = [];
  if (hasLigneRole) {
    const parametre_Ligne_Response = await fetchAllData<Parametre_Ligne_Type>(`${ PARAMETRE_FETCH_URL}/${idToUrl(data.rubrique)}/${ PARAMETRE_LIGNE_CHILD_URL}`, parametre_Ligne_TableState);
    const parametre_Ligne_Json = await getResponseData<{ data: Parametre_Ligne_Type[] }>(parametre_Ligne_Response, 'Impression : parametre_Ligne');
    parametre_Ligne_Data = parametre_Ligne_Json.data;
  }

  const parametre_Ligne_Print_Columns = parametre_Ligne_Columns.filter(
    col => col.meta.printed
  );

  const doc = (
    <ReportLayout title={title} userId={userId}>
      <ReportDetail columns={ parametre_Columns} data={data} />
      {hasLigneRole && (
        <ReportList columns={ parametre_Ligne_Print_Columns } data={ parametre_Ligne_Data } />
      )}
    </ReportLayout>
  );

  await downloadPdf(doc, `${title}.pdf`);
}