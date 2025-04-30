import React, { useState, useEffect } from "react";
import {
    Box,
    TextField,
    InputAdornment,
    IconButton,
    useMediaQuery,
    useTheme,
    alpha,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import debounce from "lodash/debounce";

interface SearchBarProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
    searchTerm,
    onSearchChange,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [inputValue, setInputValue] = useState(searchTerm);

    const debouncedSearch = React.useMemo(
        () =>
            debounce((value: string) => {
                onSearchChange(value);
            }, 0),
        [onSearchChange]
    );

    useEffect(() => {
        setInputValue(searchTerm);
    }, [searchTerm]);

    // Handle input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setInputValue(newValue);
        debouncedSearch(newValue);
    };

    // Handle clear button click
    const handleClear = () => {
        setInputValue(""); // Clear local state immediately
        debouncedSearch(""); // Trigger parent update
    };

    // Cleanup debounced function on unmount
    useEffect(() => {
        return () => {
            debouncedSearch.cancel();
        };
    }, [debouncedSearch]);

    return (
        <Box
            sx={{
                width: "100%",
                mb: 4,
                display: "flex",
                justifyContent: "center",
            }}
        >
            <TextField
                fullWidth
                size={isMobile ? "small" : "medium"}
                placeholder="Search any field"
                value={inputValue} // Use local state instead of searchTerm
                onChange={handleInputChange}
                sx={{
                    maxWidth: "600px",
                    backgroundColor: "background.paper",
                    borderRadius: 1,
                    "& .MuiInputBase-root": {
                        transition: (theme) =>
                            theme.transitions.create([
                                "border-color",
                                "background-color",
                                "box-shadow",
                            ]),
                    },
                    "& .MuiOutlinedInput-root": {
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: theme.palette.primary.main,
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: theme.palette.primary.main,
                            borderWidth: 2,
                            boxShadow: `${alpha(
                                theme.palette.primary.main,
                                0.25
                            )} 0 0 0 0.2rem`,
                        },
                    },
                }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon color="primary" />
                        </InputAdornment>
                    ),
                    endAdornment: inputValue && (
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
