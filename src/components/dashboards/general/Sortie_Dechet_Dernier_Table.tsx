"use client";

import { Box, Grid, useMediaQuery, useTheme } from "@mui/material";
import DashboardCard from "@/components/shared/DashboardCard";
import { useEffect, useState } from "react";
import { getResponseData } from "@/lib/html";
import LoadingCircle from "@/components/ui/LoadingCircle";
import ErrorMsg from "@/components/ErrorMsg";
import { ReactMemTable } from "@/components/datatable/ReactMemTable";
import { Column, TableState } from "@/lib/types";
import { Sortie_Dechet_Dernier_Type } from "@/types/retour-dechet";
import { fetch_Sortie_Dechet_Dernier_DataSet } from "@/fetch/sortie-dechet";
import { ReactCardMemList } from "@/components/datatable/ReactCardMemList";
import { pickColumns } from "@/lib/columns";

const columns: Column<Sortie_Dechet_Dernier_Type>[] = [
  { accessor: "NUMERO", header: "Numéro", width: 100, meta: { isPrimaryKey: true, printed: true, printWidth: 100 } },
  { accessor: "CLIENT_CODE", header: "Client", width: 120, meta: { printed: true, printWidth: 120 } },
  { accessor: "DATE_PIECE", header: "Date sortie", width: 120, meta: { printed: true, printWidth: 120 } },
  { accessor: "ARTICLE_CODE", header: "Article", width: 100, meta: { align: 'left', printed: true, printWidth: 100 } },
  { accessor: "ARTICLE_DESIGNATION", header: "Désignation", width: 250, meta: { printed: true, printWidth: 250 } },
  { accessor: "QUANTITE", header: "Quantité", width: 100, meta: { printed: true, printWidth: 100 } },
];

// Phones: one card per sortie line (title: numéro, subtitle: client)
const mobileColumns = pickColumns(columns, ["NUMERO", "CLIENT_CODE", "DATE_PIECE", "ARTICLE_DESIGNATION", "QUANTITE"]);

const Sortie_Dechet_Dernier_Table = () => {
  const theme = useTheme();
  // Not noSsr: the dashboard is drawn on the server too, where the screen size is unknown;
  // the first client render must match it (table), the cards follow right after
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tableState, setTableState] = useState<
    TableState<Sortie_Dechet_Dernier_Type>
  >(() => {
    return {
      page: 0,
      pageSize: 10,
      sort: null,
      filter: {},
      quickSearch: "",
    };
  });

  useEffect(() => {
    async function fetchSortie_Dechet_Dernier() {
      setLoading(true);
      setError("");
      await new Promise((resolve) => setTimeout(resolve, 100));
      try {
        const response = await fetch_Sortie_Dechet_Dernier_DataSet()
        const data = await getResponseData<Sortie_Dechet_Dernier_Type[]>(
          response,
          "Fetch Sortie Dechet Dernières",
        );
        setData(data);
      } catch (err: unknown) {
        setError(`Fetch Sortie Dechet Dernières: ${String(err)}`);
      } finally {
        setLoading(false);
      }
    }
    fetchSortie_Dechet_Dernier();
  }, []);

  return (
    <DashboardCard title="Dix dernières sorties déchets">
      <Grid container spacing={3}>
        <Grid size={12}>
          <Box>
            {loading ? (
              <LoadingCircle />
            ) : (
              <>
                {error ? (
                  <ErrorMsg error={error} />
                ) : isMobile ? (
                  <ReactCardMemList<Sortie_Dechet_Dernier_Type>
                    columns={mobileColumns}
                    allData={data}
                    tableState={tableState}
                    loading={loading}
                    onTableStateChange={setTableState}
                  />
                ) : (
                  <ReactMemTable<Sortie_Dechet_Dernier_Type>
                    columns={columns}
                    allData={data}
                    tableState={tableState}
                    loading={loading}
                    onTableStateChange={setTableState}
                  />
                )}
              </>
            )}
          </Box>
        </Grid>
      </Grid>
    </DashboardCard>
  );
};

export default Sortie_Dechet_Dernier_Table;