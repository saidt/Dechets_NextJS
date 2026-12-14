import { getResponseData } from '@/lib/html';
import { ReportDetail, ReportLayout, ReportList } from '@/components/pdf/ReportComponent';
import { downloadPdf } from '@/components/pdf/pdfService';
import { MAX_ALL_DATA_SIZE } from '@/lib/consts';
import { fetchAllData } from '@/lib/fetchData';
import { TableState } from '@/lib/types';
import { reglement_Dechet_Columns, REGLEMENT_DECHET_FETCH_URL, Reglement_Dechet_Type } from '@/types/reglement-dechet';
import { REGLEMENT_DECHET_LIGNE_CHILD_URL, reglement_Dechet_Ligne_Columns, Reglement_Dechet_Ligne_Type } from '@/types/reglement-dechet-ligne';
import { idToUrl } from "@/lib/urlId";

export async function Reglement_Dechet_Show_Print(
  data: Reglement_Dechet_Type,
  hasLigneRole: boolean,
  userId?: string,
): Promise<void> {

  const title = 'Réglement déchets'
  const reglement_Dechet_Ligne_TableState: TableState<Reglement_Dechet_Ligne_Type> = {
    page: 0,
    pageSize: MAX_ALL_DATA_SIZE,
    sort: { field: 'sortie_dechet_numero', direction: 'asc' }, 
    filter: { reglement_dechet_numero: String(data.numero) },
    quickSearch: ''
  }
  // Child lines are only loaded with the child role (the API would refuse them anyway)
  let reglement_Dechet_Ligne_Data: Reglement_Dechet_Ligne_Type[] = [];
  if (hasLigneRole) {
    const reglement_Dechet_Ligne_Response = await fetchAllData<Reglement_Dechet_Ligne_Type>(`${ REGLEMENT_DECHET_FETCH_URL}/${idToUrl(data.numero)}/${ REGLEMENT_DECHET_LIGNE_CHILD_URL}`, reglement_Dechet_Ligne_TableState);
    const reglement_Dechet_Ligne_Json = await getResponseData<{ data: Reglement_Dechet_Ligne_Type[] }>(reglement_Dechet_Ligne_Response, 'Impression : reglement_Dechet_Ligne');
    reglement_Dechet_Ligne_Data = reglement_Dechet_Ligne_Json.data;
  }

  const reglement_Dechet_Ligne_Print_Columns = reglement_Dechet_Ligne_Columns.filter(
    col => col.meta.printed
  );

  const doc = (
    <ReportLayout title={title} userId={userId}>
      <ReportDetail columns={ reglement_Dechet_Columns} data={data} />
      {hasLigneRole && (
        <ReportList columns={ reglement_Dechet_Ligne_Print_Columns } data={ reglement_Dechet_Ligne_Data } />
      )}
    </ReportLayout>
  );

  await downloadPdf(doc, `${title}.pdf`);
}