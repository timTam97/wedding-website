import React, { useState, useEffect } from 'react';
import { Fab, Zoom, useScrollTrigger } from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

const ScrollToTopButton: React.FC = () => {
  const [showButton, setShowButton] = useState(false);
  
  // Use Material UI's useScrollTrigger to detect when user has scrolled down
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 300, // Show button after scrolling down 300px
  });
  
  useEffect(() => {
    setShowButton(trigger);
  }, [trigger]);
  
  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  
  return (
    <Zoom in={showButton}>
      <Fab 
        color="primary" 
        size="small" 
        aria-label="scroll back to top"
        onClick={handleClick}
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 1000,
          boxShadow: 3,
        }}
      >
        <KeyboardArrowUpIcon />
      </Fab>
    </Zoom>
  );
};

export default ScrollToTopButton;