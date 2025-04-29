import React from 'react';
import { 
  Box, 
  TextField, 
  InputAdornment, 
  IconButton,
  useMediaQuery,
  useTheme
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ searchTerm, onSearchChange }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleClear = () => {
    onSearchChange('');
  };

  return (
    <Box 
      sx={{ 
        width: '100%', 
        mb: 4,
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <TextField
        fullWidth
        size={isMobile ? "small" : "medium"}
        placeholder="Search any field"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        sx={{
          maxWidth: '600px',
          backgroundColor: 'background.paper',
          borderRadius: 1,
          // '& .MuiOutlinedInput-root': {
          //   borderRadius: theme.shape.borderRadius,
          //   boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          //   transition: 'box-shadow 0.3s ease',
          //   '&:hover': {
          //     boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
          //   },
          //   '&.Mui-focused': {
          //     boxShadow: `0 4px 12px ${theme.palette.primary.main}25`,
          //   },
          // },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="primary" />
            </InputAdornment>
          ),
          endAdornment: searchTerm && (
            <InputAdornment position="end">
              <IconButton
                aria-label="clear search"
                onClick={handleClear}
                edge="end"
                size="small"
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );
};

export default SearchBar;