"use client";

import { Box, CircularProgress, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function Home() {
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
     async function wait() {
      await new Promise((resolve) => setTimeout(resolve, 100));
      setLoading(false);
    }
    wait(); 
  }, []);

  return (
    <>
      {loading ? (
        <CircularProgress />
      ) : (
        <>
          <Typography
            variant="h4"
            sx={{
              mb: 3,
              textAlign: 'center',
              fontWeight: 'bold',
            }}
          >
            Page d'accueil
          </Typography>
          {/* Desktop: the landscape image, at most 950 px wide. Phones: the portrait one
              (540 x 720, 3:4), as wide as the screen. Chosen by CSS (display), so the server
              render and the first client render match. */}
          <Box sx={{ textAlign: "center", display: { xs: "none", md: "block" } }}>
            <Image
              src="/images/cables.png"
              alt="Câbles déchets"
              width={950}
              height={600}
              sizes="950px"
              style={{ maxWidth: "100%", height: "auto" }}
            />
          </Box>
          <Box sx={{ textAlign: "center", display: { xs: "block", md: "none" } }}>
            <Image
              src="/images/cables-mobile.png"
              alt="Câbles déchets"
              width={540}
              height={720}
              sizes="100vw"
              style={{ width: "100%", maxWidth: 540, height: "auto" }}
            />
          </Box>
        </>
      )}
    </>
  );
}