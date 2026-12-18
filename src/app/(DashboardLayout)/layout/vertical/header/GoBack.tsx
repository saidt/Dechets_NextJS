"use client"
import { IconButton, Tooltip } from "@mui/material";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";

const GoBack = () => {
  const router = useRouter();

  const handleClick = () => {
    // Opened in a new tab or from a direct link: there is no page to go back to.
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <Tooltip title="Retour">
      <IconButton color="inherit" aria-label="retour" onClick={handleClick}>
        <Icon icon="solar:arrow-left-linear" height={20} />
      </IconButton>
    </Tooltip>
  );
};

export default GoBack;