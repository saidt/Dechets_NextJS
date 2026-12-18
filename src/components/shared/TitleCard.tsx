"use client"

import { useTheme } from '@mui/material/styles';
import { Box, Card, CardHeader, Divider, Typography, useMediaQuery } from '@mui/material';
import { useContext } from 'react';
import { CustomizerContext } from "@/app/context/customizerContext";

type TitleCardProps = {
  title?: React.ReactNode;
  children?: React.ReactNode;
};

const TitleCard = ({ title, children }: TitleCardProps) => {
  const theme = useTheme();
  const borderColor = theme.palette.divider;
  const { isCardShadow } = useContext(CustomizerContext);
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });

  // Phone: no card around the page, the title on one small line (ellipsis when too long)
  if (isMobile) {
    return (
      <Box>
        {title && (
          <Typography
            variant="subtitle1"
            component="h1"
            sx={{ fontWeight: "bold", px: 1, py: 0.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          >
            {title}
          </Typography>
        )}
        {children}
      </Box>
    );
  }

  return (
    <Card
      sx={{ padding: 0, border: !isCardShadow ? `1px solid ${borderColor}` : 'none' }}
      elevation={isCardShadow ? 9 : 0}
      variant={!isCardShadow ? 'outlined' : undefined}
    >
      <CardHeader
        sx={{
          padding: '16px',
        }}
        title={title}
      />
      <Divider />
      {children}
    </Card>
  );
};

export default TitleCard;