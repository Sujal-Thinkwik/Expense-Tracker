import { Text, Title } from "@mantine/core";

type PageHeadingProps = {
  title: string;
  description?: string;
};

const PageHeading: React.FC<PageHeadingProps> = ({ title, description }) => {
  return (
    <>
      <Title order={2}>{title}</Title>
      {description && <Text c="dimmed">{description}</Text>}
    </>
  )
}

export default PageHeading