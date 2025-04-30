import { styled, Theme } from "@mui/material/styles";
import { Container } from "@mui/material";

export const StyledContainer = styled(Container)(
    ({ theme }: { theme: Theme }) => ({
        minHeight: "100vh",
        paddingBottom: theme.spacing(8),
        transition: "background-color 0.3s, color 0.3s",
        "& .section-title": {
            position: "relative",
            color: theme.palette.primary.main,
            "&::after": {
                content: '""',
                position: "absolute",
                bottom: "-8px",
                left: "0",
                width: "60px",
                height: "4px",
                backgroundColor: theme.palette.primary.main,
                borderRadius: "2px",
            },
        },
    })
);
