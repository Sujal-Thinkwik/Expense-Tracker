
import {
  Card,
  Group,
  Text,
  ThemeIcon,
  SimpleGrid,
  Box,
} from "@mantine/core";

import { IoMdTrendingUp, IoMdTrendingDown } from "react-icons/io";
import { IoWalletOutline } from "react-icons/io5";

const SummaryCard = () => {
  const summaryData = [
    {
      title: "Credited Amount",
      amount: "₹ 45,000.00",
      icon: IoMdTrendingUp,
      color: "green",
    //   bg: "#EAF8EF",
    },
    {
      title: "Debited Amount",
      amount: "₹ 18,500.00",
      icon: IoMdTrendingDown,
      color: "red",
      bg: "#FDECEC",
    },
    {
      title: "Current Balance",
      amount: "₹ 26,500.00",
      icon: IoWalletOutline,
      color: "blue",
      bg: "#EAF2FF",
    },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} mt="md" spacing="lg">
      {summaryData.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.title}
            shadow="md"
            padding="xl"
            radius="lg"
            withBorder
            bg={item.bg}
          >
            <Group align="center" gap="lg" h="100%">
              <ThemeIcon
                size={65}
                radius="lg"
                variant="light"
                color={item.color}
              >
                <Icon size={32} />
              </ThemeIcon>

              <Box>
                <Text
                  fz="xs"   
                  c="dimmed"
                  tt="uppercase"
                  fw={600}
                >
                  {item.title}
                </Text>

                <Text size="xl" fw={800} c="dark">
                  {item.amount}
                </Text>
              </Box>
            </Group>
          </Card>
        );
      })}
    </SimpleGrid>
  );
};

export default SummaryCard;
