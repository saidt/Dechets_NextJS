"use client";

import { Grid, Box, Typography } from "@mui/material";
import Sortie_Dechet_Count_Chart from "@/components/dashboards/general/Sortie_Dechet_Count_Chart";
import SortieDechetPoidsChart from "@/components/dashboards/general/Sortie_Dechet_Poids_Chart";
import RetourDechetCountCard from "@/components/dashboards/general/Retour_Dechet_Count_Card";
import Weather_CardCard from "@/components/dashboards/general/Weather_Card";
import Sortie_Dechet_Dernier_Table from "@/components/dashboards/general/Sortie_Dechet_Dernier_Table";
import Sortie_Dechet_CountCard from "@/components/dashboards/general/Sortie_Dechet_Count_Card";
import Sortie_Dechet_Non_Valide_CountCard from "@/components/dashboards/general/Sortie_Dechet_Non_Valide_Count_Card";
import Retour_Dechet_Non_Valide_CountCard from "@/components/dashboards/general/Retour_Dechet_Non_Valide_Count_Card";
import Welcome from "@/app/(DashboardLayout)/shared/welcome/Welcome";
import { useEffect, useState } from "react";
import { fetchPeriode, PeriodeResultType } from "@/lib/periode";
import { useAppContext } from "@/app/context/AppContext";
import { handleError } from "@/lib/error";
import LoadingCircle from "@/components/ui/LoadingCircle";

type PeriodeComponentProps = { 
  loading: boolean;
  dateDeb: Date | null;
  dateFin: Date | null;
};

const PeriodeComponent = ({ loading, dateDeb, dateFin }: PeriodeComponentProps) => {
  if (loading) {
    return <LoadingCircle />
  }
  else {
    return (
      <Typography variant="h5" component="h1" gutterBottom sx={{ mb: 2 }}>
        Période du {dateDeb?.toLocaleDateString()} au {dateFin?.toLocaleDateString()}
      </Typography>
    )
  }
}

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [dateDeb, setDateDeb] = useState<Date | null>(new Date());
  const [dateFin, setDateFin] = useState<Date | null>(new Date());

  const { addNotification } = useAppContext();

  useEffect(() => {
    async function fetch_Periode() {
      setLoading(true);
      try {
        const result : PeriodeResultType = await fetchPeriode();
        // On error the dates are the current month (the error is shown below)
        setDateDeb(result.dateDeb);
        setDateFin(result.dateFin);
        if (result.error) {
          addNotification(result.error, "error");
        }
      }
      catch (err) {
        handleError("Dashboard fetch_Periode failed", err, addNotification);
      }
      finally {
        setLoading(false);
      }
    }
    fetch_Periode();
  }, []);

  return (
    <Box>
      <PeriodeComponent loading={loading} dateDeb={dateDeb} dateFin={dateFin} />
      <Grid container spacing={3}>
        <Grid
          size={{
            xs: 12,
            lg: 3,
          }}
        >
          <Sortie_Dechet_CountCard />
        </Grid>
        <Grid
          size={{
            xs: 12,
            lg: 3,
          }}
        >
          <RetourDechetCountCard />
        </Grid>
        <Grid
          size={{
            xs: 12,
            lg: 3,
          }}
        >
          <Sortie_Dechet_Non_Valide_CountCard />
        </Grid>
        <Grid
          size={{
            xs: 12,
            lg: 3,
          }}
        >
          <Retour_Dechet_Non_Valide_CountCard  />
        </Grid>
        <Grid
          size={{
            xs: 12,
            lg: 8,
          }}
        >
          <Sortie_Dechet_Count_Chart />
        </Grid>
        <Grid
          size={{
            xs: 12,
            lg: 4,
          }}
        >
          <Weather_CardCard />
        </Grid>
        <Grid
          size={{
            xs: 12,
            lg: 8,
          }}
        >
          <SortieDechetPoidsChart />
        </Grid>

        <Grid size={12}>
          <Sortie_Dechet_Dernier_Table />
        </Grid>
      </Grid>
      <Welcome />
    </Box>
  );
}