import { getResponseData } from '@/lib/html';
import { ReportDetail, ReportLayout, ReportList } from '@/components/pdf/ReportComponent';
import { downloadPdf } from '@/components/pdf/pdfService';
import { MAX_ALL_DATA_SIZE } from '@/lib/consts';
import { fetchAllData } from '@/lib/fetchData';
import { TableState } from '@/lib/types';
import { sortie_Dechet_Columns, SORTIE_DECHET_FETCH_URL, Sortie_Dechet_Type } from '@/types/sortie-dechet';
import { SORTIE_DECHET_DETAIL_CHILD_URL, sortie_Dechet_Detail_Columns, Sortie_Dechet_Detail_Type } from '@/types/sortie-dechet-detail';
import { SORTIE_DECHET_LIGNE_CHILD_URL, sortie_Dechet_Ligne_Columns, Sortie_Dechet_Ligne_Type } from '@/types/sortie-dechet-ligne';
import { idToUrl } from "@/lib/urlId";

export async function Sortie_Dechet_Show_Print(
  data: Sortie_Dechet_Type,
  hasLigneRole: boolean,
  hasDetailRole: boolean,
  userId?: string,
): Promise<void> {

  const title = 'Sortie déchets'

  const lignesTableState: TableState<Sortie_Dechet_Ligne_Type> = {
    page: 0,
    pageSize: MAX_ALL_DATA_SIZE,
    sort: { field: 'ligne_numero', direction: 'asc' },
    filter: { sortie_dechet_numero: String(data.numero) },
    quickSearch: ''
  }
  // Child lines are only loaded with the child role (the API would refuse them anyway)
  let lignesData: Sortie_Dechet_Ligne_Type[] = [];
  if (hasLigneRole) {
    const lignesResponse = await fetchAllData<Sortie_Dechet_Ligne_Type>(`${SORTIE_DECHET_FETCH_URL}/${idToUrl(data.numero)}/${SORTIE_DECHET_LIGNE_CHILD_URL}`, lignesTableState);
    const lignesJson = await getResponseData<{ data: Sortie_Dechet_Ligne_Type[] }>(lignesResponse, 'Impression : lignes');
    lignesData = lignesJson.data;
  }

  const detailsTableState: TableState<Sortie_Dechet_Detail_Type> = {
    page: 0,
    pageSize: MAX_ALL_DATA_SIZE,
    sort: { field: 'ligne_numero', direction: 'asc' },
    filter: { sortie_dechet_numero: String(data.numero) },
    quickSearch: ''
  }
  // Child lines are only loaded with the child role (the API would refuse them anyway)
  let detailsData: Sortie_Dechet_Detail_Type[] = [];
  if (hasDetailRole) {
    const detailsResponse = await fetchAllData<Sortie_Dechet_Detail_Type>(`${SORTIE_DECHET_FETCH_URL}/${idToUrl(data.numero)}/${SORTIE_DECHET_DETAIL_CHILD_URL}`, detailsTableState);
    const detailsJson = await getResponseData<{ data: Sortie_Dechet_Detail_Type[] }>(detailsResponse, 'Impression : details');
    detailsData = detailsJson.data;
  }

  const lignesColumns = sortie_Dechet_Ligne_Columns.filter(
    col => col.meta.printed
  );

  const detailColumns = sortie_Dechet_Detail_Columns.filter(
    col => col.meta.printed
  );

  const doc = (
    <ReportLayout title={title} userId={userId}>
      <ReportDetail columns={sortie_Dechet_Columns} data={data} />
      {hasLigneRole && (
        <ReportList columns={lignesColumns} data={lignesData} />
      )}
      {hasDetailRole && (
        <ReportList columns={detailColumns} data={detailsData} />
      )}
    </ReportLayout>
  );

  await downloadPdf(doc, `${title}.pdf`);
}