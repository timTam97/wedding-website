import React, { useState } from 'react';
import { Button, Menu, MenuItem } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

interface NavigationMenuProps {
    notAttending: boolean;
    notResponded: boolean;
}

const NavigationMenu: React.FC<NavigationMenuProps> = ({ notAttending, notResponded }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    
    const handleClose = () => {
        setAnchorEl(null);
    };
    
    const scrollToSection = (sectionId: string) => {
        const element = document.getElementById(sectionId);
        element?.scrollIntoView({ behavior: 'smooth' });
        handleClose();
    };
    
    return (
        <>
            <Button
                variant="outlined"
                color="primary"
                onClick={handleClick}
                endIcon={<KeyboardArrowDownIcon />}
                sx={{ py: 1, px: 3 }}
            >
                Jump to
            </Button>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                    'aria-labelledby': 'navigation-button',
                }}
            >
                {notAttending && (
                    <MenuItem onClick={() => scrollToSection('not-attending-section')}>
                        Not Attending
                    </MenuItem>
                )}
                {notResponded && (
                    <MenuItem onClick={() => scrollToSection('not-responded-section')}>
                        Not Responded
                    </MenuItem>
                )}
                <MenuItem onClick={() => scrollToSection('add-attendee-section')}>
                    Add Attendee
                </MenuItem>
            </Menu>
        </>
    );
};

export default NavigationMenu;