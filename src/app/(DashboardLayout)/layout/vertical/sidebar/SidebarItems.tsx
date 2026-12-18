import Menuitems, { filterMenuByRole } from './MenuItems';
import useAuth from '@/app/context/UseAuth';
import { usePathname } from "next/navigation";
import { Box, List, ListItemButton, ListItemIcon, ListItemText, useMediaQuery } from '@mui/material';
import { Icon } from "@iconify/react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import NavItem from './NavItem';
import NavGroup, { isNavElement, isNavGroup, NavElementType, NavItem_Type } from './NavGroup';

import { CustomizerContext } from '@/app/context/customizerContext';
import { useContext } from 'react';
import { useSession } from 'next-auth/react';
import GuestMenuitems from './GuestNavItems';
import { setMenuPath, useMenuPath } from './menuPath';

/** True when the page shown is this item or one of its sub-menus' items. */
function containsPath(item: NavElementType, pathname: string): boolean {
  if (item.href && item.href === pathname) return true;
  return (item.children ?? []).some((c) => containsPath(c, pathname));
}

/**
 * Follows the saved titles down the menu. Stops at the first title that is no longer there
 * (menu changed, role removed), so the result is always a real level.
 */
function resolveLevel(items: NavItem_Type[], path: string[]) {
  let level = items;
  const parents: NavElementType[] = [];
  for (const title of path) {
    const parent = level.find((i): i is NavElementType => isNavElement(i) && i.title === title && !!i.children);
    if (!parent) break;
    parents.push(parent);
    level = parent.children ?? [];
  }
  return { level, parents };
}

/**
 * Sidebar menu, one level at a time: an item with children opens its own level (›),
 * the first row goes back up (‹). The level shown is kept (menuPath.ts), so the panel
 * reopens where the user left it.
 */
const SidebarItems = () => {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { isSidebarHover, isCollapse, isMobileSidebar, setIsMobileSidebar, isBorderRadius } = useContext(CustomizerContext);

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? isCollapse == "mini-sidebar" && !isSidebarHover : '';

  const { data: session } = useSession();
  // Only the menus the user has the role for
  const { hasRole } = useAuth();
  const items = session ? filterMenuByRole(Menuitems, hasRole) : GuestMenuitems;

  const savedPath = useMenuPath();
  const { level, parents } = resolveLevel(items, savedPath);
  const path = parents.map((p) => p.title);
  const current = parents.at(-1);

  const rowSx = {
    mb: "2px",
    py: "8px",
    px: "12px",
    whiteSpace: "nowrap",
    borderRadius: `${isBorderRadius * 3}px`,
  };

  return (
    <Box sx={{ px: 2, borderRadius: 0, mt: 2 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {current && (
          <ListItemButton
            onClick={() => setMenuPath(path.slice(0, -1))}
            sx={{ ...rowSx, mb: 1, bgcolor: "action.hover", fontWeight: 700 }}
            aria-label={`Retour : ${current.title}`}
          >
            <ListItemIcon sx={{ minWidth: "32px", color: "inherit" }}>
              <IconChevronLeft size="1.25rem" />
            </ListItemIcon>
            {!hideMenu && (
              <ListItemText slotProps={{ primary: { sx: { fontWeight: 700 } } }}>
                {t(current.title)}
              </ListItemText>
            )}
          </ListItemButton>
        )}

        {level.map((item, i) => {
          if (isNavGroup(item)) {
            return <NavGroup item={item} hideMenu={hideMenu} key={`${item.subheader}-${i}`} />;
          }
          if (item.children) {
            // Sub-menu: opens its own level; highlighted when the page shown is inside it
            const inside = containsPath(item, pathname);
            return (
              <ListItemButton
                key={item.id}
                onClick={() => setMenuPath([...path, item.title])}
                sx={{
                  ...rowSx,
                  color: inside ? "secondary.main" : "text.primary",
                  "&:hover": { bgcolor: "secondary.light", color: "secondary.main" },
                }}
              >
                <ListItemIcon sx={{ minWidth: "32px", p: "3px 0", color: "inherit" }}>
                  <Icon icon={item.icon || ''} height={20} />
                </ListItemIcon>
                {!hideMenu && <ListItemText>{t(item.title)}</ListItemText>}
                {!hideMenu && <IconChevronRight size="1rem" />}
              </ListItemButton>
            );
          }
          return (
            <NavItem
              item={item}
              key={item.id}
              pathDirect={pathname}
              hideMenu={hideMenu}
              onClick={() => setIsMobileSidebar(!isMobileSidebar)}
            />
          );
        })}
      </List>
    </Box>
  );
};
export default SidebarItems;
