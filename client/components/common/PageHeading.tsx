"use client";

import { Anchor, Box, Breadcrumbs, Group, Text, Title } from "@mantine/core";
import Link from "next/link";
import { IoChevronForward, IoGridOutline, IoHomeOutline } from "react-icons/io5";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type PageHeadingProps = {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  rightSection?: React.ReactNode;
};

const PageHeading: React.FC<PageHeadingProps> = ({
  title,
  description,
  breadcrumbs,
  rightSection,
}) => {
  // An empty trail means this is the dashboard itself, so "Dashboard" is the
  // current page rather than a link.
  const isDashboard = breadcrumbs?.length === 0;

  return (
    <Group justify="space-between" align="flex-end" mb="" gap="md">
      <Box>
        {breadcrumbs && (
          <Breadcrumbs
            separator={<IoChevronForward size={12} />}
            separatorMargin={6}
            mb="xs"
            c="dimmed"
          >
            <Anchor
              component={Link}
              href="/"
              c="dimmed"
              aria-label="Home"
              display="flex"
              td="none"
            >
              <Group gap="5px">
                <IoHomeOutline size={14} />{" "}
                <Text fz="sm" ml={4}>
                  Home
                </Text>
              </Group>
            </Anchor>

            {isDashboard ? (
              <Group gap="5px" c="primary" aria-current="page">
                <IoGridOutline size={14} />
                <Text fz="sm" ml={4} fw={600} c="inherit">
                  Dashboard
                </Text>
              </Group>
            ) : (
              <Anchor
                component={Link}
                href="/dashboard"
                c="dimmed"
                aria-label="Dashboard"
                display="flex"
                td="none"
              >
                <Group gap="5px">
                  <IoGridOutline size={14} />{" "}
                  <Text fz="sm" ml={4}>
                    Dashboard
                  </Text>
                </Group>
              </Anchor>
            )}
            
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return item.href && !isLast ? (
                <Anchor
                  key={item.label}
                  component={Link}
                  href={item.href}
                  c="dimmed"
                  fz="sm"
                >

                  {item.label}
                </Anchor>
              ) : (
                <Text
                  key={item.label}
                  fz="sm"
                  fw={isLast ? 600 : 400}
                  c={isLast ? "primary" : "dimmed"}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </Text>
              );
            })}
          </Breadcrumbs>
        )}

        <Title order={2} fw={700}>
          {title}
        </Title>
        {description && (
          <Text c="dimmed" fz="sm" mt={4}>
            {description}
          </Text>
        )}
      </Box>

      {rightSection && <Group gap="sm">{rightSection}</Group>}
    </Group>
  );
};

export default PageHeading;
