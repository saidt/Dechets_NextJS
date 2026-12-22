import { useState } from 'react';
import {
  IconButton,
  Dialog,
  DialogContent,
  Stack,
  Divider,
  Box,
  List,
  ListItemText,
  Typography,
  ListItemButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { IconX } from '@tabler/icons-react';
import { MuiTextField } from '@/components/form-show/Inputs';
import Menuitems, { filterMenuByRole } from '../sidebar/MenuItems';
import useAuth from '@/app/context/UseAuth';
import Link from 'next/link';
import { Icon } from "@iconify/react";
import { useSession } from 'next-auth/react';

interface menuType {
  title: string;
  id: string;
  subheader: string;
  children: menuType[];
  href: string;
}

const Search = () => {
  const theme = useTheme();
  // Phones: the search fills the screen
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });

  const { data: session} = useSession()

  // drawer top
  // Hooks must run on every render, before any early return
  const [showDrawer2, setShowDrawer2] = useState(false);
  const [search, setSerach] = useState('');

  const handleDrawerClose2 = () => {
    setShowDrawer2(false);
  };

  const filterRoutes = (rotr: menuType[], cSearch: string) => {
    if (rotr.length > 1)
      // By page name or address, case-insensitive
      return rotr.filter((t) =>
        !!t.title && (t.title.toLocaleLowerCase().includes(cSearch.toLocaleLowerCase())
          || t.href.toLocaleLowerCase().includes(cSearch.toLocaleLowerCase())),
      );

    return rotr;
  };
  const { hasRole } = useAuth();
  // The pages at any depth (the sidebar groups them in sub-menus), without group titles
  const pages = (items: menuType[]): menuType[] =>
    items.flatMap((i) => (i.children ? pages(i.children) : i.title ? [i] : []));
  // Search only among the menus the user has the role for
  const searchData = filterRoutes(pages(filterMenuByRole(Menuitems, hasRole) as menuType[]), search);


  if (!session) {
    return <></>
  }

  return (<>
    <IconButton
      aria-label="show 4 new mails"
      color="inherit"
      aria-controls="search-menu"
      aria-haspopup="true"
      onClick={() => setShowDrawer2(true)}
      size="large"
    >
      <Icon icon="solar:magnifer-linear" height={20} />
    </IconButton>
    <Dialog
      open={showDrawer2}
      onClose={() => setShowDrawer2(false)}
      fullWidth
      maxWidth={'sm'}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      fullScreen={isMobile}
      slotProps={{ paper: { sx: isMobile ? {} : { position: 'fixed', top: 30, m: 0 } } }}
    >
      <DialogContent className="testdialog">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <MuiTextField
            mode="Create"
            id="tb-search"
            placeholder="Search here"
            fullWidth
            autoFocus
            value={search}
            onChange={(e) => setSerach(e.target.value)}
            onClear={() => setSerach('')}
            slotProps={{
              htmlInput: { 'aria-label': 'Search here' }
            }}
          />
          <IconButton size="small" onClick={handleDrawerClose2}>
            <IconX size="18" />
          </IconButton>
        </Stack>
      </DialogContent>
      <Divider />
      <Box sx={{ p: 2, maxHeight: isMobile ? undefined : '60vh', overflow: 'auto' }}>
        <Typography variant="h5" sx={{ p: 1 }}>
          Quick Page Links
        </Typography>
        <Box>
          <List component="nav">
            {searchData.map((menu: menuType) => {
              return (
                <Box sx={{
                  overflow: 'hidden',
                  border: '1px solid transparent',
                  '&:hover': {
                    border: '1px dashed',
                    borderColor: 'primary.main'
                  }
                }} key={menu.title ? menu.id : menu.subheader}>
                  {menu.title && !menu.children ? (
                    <ListItemButton sx={{ py: 0.5, px: 1 }} href={menu?.href} component={Link} onClick={() => setShowDrawer2(false)}>
                      <ListItemText
                        primary={menu.title}
                        secondary={menu?.href}
                        sx={{ my: 0, py: 0.5 }}
                      />
                    </ListItemButton>
                  ) : (
                    ''
                  )}
                  {menu.children ? (
                    <>
                      {menu.children.map((child: menuType) => {
                        return (
                          <ListItemButton
                            sx={{ py: 0.5, px: 1 }}
                            href={child.href}
                            component={Link}
                            key={child.title ? child.id : menu.subheader}
                          >
                            <ListItemText
                              primary={child.title}
                              secondary={child.href}
                              sx={{ my: 0, py: 0.5 }}
                            />
                          </ListItemButton>
                        );
                      })}
                    </>
                  ) : (
                    ''
                  )}
                </Box>
              );
            })}
          </List>
        </Box>
      </Box>
    </Dialog>
  </>);
};

export default Search;