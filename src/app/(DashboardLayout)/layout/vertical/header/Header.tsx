"use client"
import {
  IconButton,
  Box,
  AppBar,
  useMediaQuery,
  Toolbar,
  styled,
  Stack,
} from "@mui/material";
import { IconDots } from "@tabler/icons-react";
import Profile from "./Profile";
import Search from "./Search";
import GoBack from "./GoBack";
import Language from "./Language";

import MobileRightSidebar from "./MobileRightSidebar";
import Logo from "../../shared/logo/Logo";
import DarkLightMode from "./DarkLightMode";
import { useContext, useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { CustomizerContext } from '@/app/context/customizerContext';


// Module level: a styled component created inside a component is a new component
// type on every render, so React remounted everything inside it.
const AppBarStyled = styled(AppBar)(({ theme }) => ({
  boxShadow: "none !important",
  background: theme.palette.primary.main,
  justifyContent: "center",
  backdropFilter: "blur(4px)",
  [theme.breakpoints.up("lg")]: {
    minHeight: '64px',
  },
}));
const ToolbarStyled = styled(Toolbar)(({ theme }) => ({
  width: "100%",
  color: theme.palette.warning.contrastText,
  gap: "8px",
  padding: '0 20px'
}));

const Header = () => {
  const { isSidebarHover, isCollapse, setIsCollapse, isMobileSidebar, setIsMobileSidebar } = useContext(CustomizerContext);
  const [height, setHeight] = useState("0px");

  const handleChange = () => {
    height == "0px" ? setHeight("auto") : setHeight("0px");
  };
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const lgDown = useMediaQuery((theme) => theme.breakpoints.down("lg"));

  const toggleWidth =
    isCollapse == 'mini-sidebar' && !isSidebarHover
      ? '75px'
      : '256px';

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 992) {
        setHeight("0px");
      }
    };
    window.addEventListener("resize", handleResize);

    // Cleanup function to remove event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <AppBarStyled position="sticky" color="default">
        <ToolbarStyled>
          {/* ------------------------------------------- */}
          {/* Logo */}
          {/* ------------------------------------------- */}

          {lgUp ? (
            <>
              <Box
                sx={{
                  width: toggleWidth,
                }}
              >
                <Logo />

              </Box>
            </>
          ) : (
            <>
              <IconButton
                color="inherit"
                aria-label="menu"
                onClick={() => setIsMobileSidebar(!isMobileSidebar)}
              >
                <Icon icon="solar:list-bold" height={20} />
              </IconButton>
              <GoBack />
              <Search />
            </>
          )}
          {/* ------------------------------------------- */}
          {/* Toggle Button Sidebar */}
          {/* ------------------------------------------- */}

          {lgUp ? (
            <>
              <IconButton
                color="inherit"
                aria-label="menu"
                onClick={() =>
                  setIsCollapse(isCollapse === "full-sidebar" ? "mini-sidebar" : "full-sidebar")
                }
              >
                <Icon icon="solar:list-bold" height={20} />
              </IconButton>
            </>
          ) : null}
          {/* ------------------------------------------- */}
          {/* Search Dropdown, then Go back */}
          {/* ------------------------------------------- */}
          {lgUp ? (
            <>
              <Search />
              <GoBack />
            </>
          ) : null}

          <Box sx={{ flexGrow: 1 }} />

          {lgUp ? (
            <>
              <Stack spacing={2} direction="row" sx={{ alignItems: 'center' }}>
                <Language />
                {/* ------------------------------------------- */}
                {/* DarkLightMode */}
                {/* ------------------------------------------- */}
                <DarkLightMode />
                {/* ------------------------------------------- */}
                {/* Toggle Right Sidebar for mobile */}
                {/* ------------------------------------------- */}
                {lgDown ? <MobileRightSidebar /> : null}
                <Profile />
              </Stack>
            </>
          ) : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                width: toggleWidth,
              }}
            >
              <Logo />
            </Box>
          )}
          {lgUp ? null : (
            <>
              <Box sx={{ flexGrow: 1 }} />
            </>
          )}
          {lgUp ? null : (
            <>
              <IconButton
                onClick={handleChange}
                aria-label="show 4 new mails"
                color="inherit"
                size="large"
              >
                <IconDots size="22" />
              </IconButton>
            </>
          )}
        </ToolbarStyled>
        <Box
          sx={{
            maxHeight: height,
            width: "100%",
            backgroundColor: "transparent",
            transition: "all 2s ease",
            overflow: "hidden",
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            sx={{ justifyContent: "space-between", alignItems: 'center', paddingX: 3 }}
          >
            <Stack spacing={2} direction="row" sx={{ alignItems: 'center' }}>
              {/* ------------------------------------------- */}
              {/* Toggle Right Sidebar for mobile */}
              {/* ------------------------------------------- */}
              {lgDown ? <MobileRightSidebar /> : null}
            </Stack>
            <Stack spacing={2} direction="row" sx={{ alignItems: 'center' }}>
              {/* ------------------------------------------- */}
              {/* Language */}
              {/* ------------------------------------------- */}
              <Language />
              {/* ------------------------------------------- */}
              {/* DarkLightMode */}
              {/* ------------------------------------------- */}
              <DarkLightMode />
              {/* ------------------------------------------- */}
              {/* Profile */}
              {/* ------------------------------------------- */}
              <Profile />

            </Stack>
          </Stack>
        </Box>
      </AppBarStyled >
    </>
  );
};

export default Header;


