import { ColorSwatch } from "@mantine/core";

/** Small dot in a category's colour. */
const CategoryColorDot = ({ color, size = 12 }: { color: string; size?: number }) => (
  <ColorSwatch color={`var(--mantine-color-${color}-6)`} size={size} withShadow={false} />
);

export default CategoryColorDot;
