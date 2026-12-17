import { Box, Card, Center, Grid, GridCol, Image, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

type SettingsSectionProps = {
  title: string;
  description: string;
  /** Optional picture for the left side, e.g. "/illustrations/profile.svg". */
  illustration?: string;
  children: ReactNode;
};

const Heading = ({ title, description }: { title: string; description: string }) => (
  <Box>
    <Title order={4} fw={700}>
      {title}
    </Title>
    <Text fz="sm" c="dimmed" mt={4}>
      {description}
    </Text>
  </Box>
);

/**
 * One settings block.
 * - With an illustration: the picture alone on the left; title, description
 *   and the form on the right.
 * - Without: title and description on the left, the form on the right.
 */
const SettingsSection = ({ title, description, illustration, children }: SettingsSectionProps) => (
  <Card radius="lg" padding="xl">
    {/* Centre the picture beside the form; plain headings stay at the top. */}
    <Grid gap="xl" align={illustration ? "center" : "flex-start"}>
      <GridCol span={{ base: 12, md: 4 }} visibleFrom={illustration ? "md" : undefined}>
        {illustration ? (
          // Decorative only (empty alt); hidden on phones, where it would push the form down.
          <Center>
            <Image src={illustration} alt="" maw={260} />
          </Center>
        ) : (
          <Heading title={title} description={description} />
        )}
      </GridCol>
      <GridCol span={{ base: 12, md: 8 }}>
        {illustration && (
          <Box mb="lg">
            <Heading title={title} description={description} />
          </Box>
        )}
        {children}
      </GridCol>
    </Grid>
  </Card>
);

export default SettingsSection;
