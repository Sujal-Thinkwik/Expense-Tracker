import { Title, Text, Box } from "@mantine/core";

interface LogoProps {
  withDescription?: boolean;
  align?: "left" | "center" | "right";
  fz?: "xs" | "sm" | "md" | "lg" | "xl" | string;
}

const Logo:React.FC<LogoProps> = ({ withDescription=true, align="center",fz='md' }) => {
  return (
    <>
      <Box>
        <Title order={3} ta={align}>
          Expense{" "}
          <Text component="span" c="primary" inherit>
            Tracker.
          </Text>
        </Title>
        {withDescription && (
          <Text c="gray.5" fz={fz} textWrap="wrap" ta={align}>
            Manage your expenses and track your finances effortlessly.
          </Text>
        )}
      </Box>
    </>
  );
};

export default Logo;
