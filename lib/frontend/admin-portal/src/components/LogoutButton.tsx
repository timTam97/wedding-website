import { useAuth0 } from "@auth0/auth0-react";
import { Button, styled } from "@mui/material";

const StyledButton = styled(Button)(({ theme }) => ({
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    padding: "8px 24px",
    fontFamily: '"Roboto", sans-serif',
    fontWeight: 500,
    fontSize: "1rem",
    textTransform: "none",
    borderRadius: "4px",
    transition: "all 0.3s ease",
    "&:hover": {
        backgroundColor: theme.palette.primary.dark,
        transform: "translateY(-2px)",
        boxShadow: theme.shadows[4],
    },
    boxShadow: theme.shadows[2],
}));

const LogoutButton = () => {
    const { logout } = useAuth0();
    return (
        <StyledButton
            onClick={() =>
                logout({ logoutParams: { returnTo: window.location.origin } })
            }
            variant="contained"
        >
            Sign Out
        </StyledButton>
    );
};

export default LogoutButton;
