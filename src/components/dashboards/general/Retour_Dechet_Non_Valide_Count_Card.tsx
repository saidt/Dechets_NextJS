import { Box, CardContent, Card, Typography, Stack, Grid } from "@mui/material";
import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";
import { getResponseData } from "@/lib/html";
import LoadingCircle from "@/components/ui/LoadingCircle";
import ErrorMsg from "@/components/ErrorMsg";
import { fetch_Retour_Dechet_Non_Valide_Count } from "@/fetch/retour-dechet";

const Retour_Dechet_Non_Valide_CountCard = () => {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchRetourDechetValideData() {
      setLoading(true)
      setError('');
      await new Promise((resolve) => setTimeout(resolve, 100));
      try {
        const response = await fetch_Retour_Dechet_Non_Valide_Count();
        const data = await getResponseData<{ count: number }>(response, 'Fetch Retour Déchet Non Validé Count')
        setCount(data.count);
      }
      catch (err: unknown) {
        setError(`Fetch Retour Déchet Non Validé Count: ${String(err)}`);
      }
      finally {
        setLoading(false)
      }
    }
    fetchRetourDechetValideData();
  }, []);
  
  return (
    <Card variant="outlined" sx={{ p: 0, bgcolor: "secondary.main" }}>
      <CardContent>
        <Stack sx={{ direction: "row", alignItems: "center", spacing: 2, mb: 3 }}>
          <Box
            sx={{
              backgroundColor: "rgba(0,0,0,0.1)",
              width: "48px",
              height: "48px",
              borderRadius: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <Icon
              icon="solar:chart-square-line-duotone"
              width={24}
              height={24}
            />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ color: "white" }}>
              Nombre des retours déchets non validés période
            </Typography>
          </Box>
        </Stack>
        <Grid container spacing={3}>
          <Grid sx={{ display: "flex", alignItems: "center" }} size={5}>
            {loading ? (
              <LoadingCircle />
            ) : (
              <>
                {error ? (                  
                  <ErrorMsg error={error} />
                ) : (
                  <Typography sx={{ variant: "h5", fontWeight: "400", fontSize: "30px", color: "white" }}>
                    {count.toLocaleString()}
                  </Typography>
                )}
              </>
            )}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default Retour_Dechet_Non_Valide_CountCard;