import { CheckIcon, ColorSwatch, Group, Input, Tooltip } from "@mantine/core";
import { CATEGORY_COLORS } from "../category.constants";

type CategoryColorPickerProps = {
  value: string;
  onChange: (color: string) => void;
  label?: string;
};

/** Row of colour swatches; the chosen one shows a tick. */
const CategoryColorPicker = ({ value, onChange, label = "Colour" }: CategoryColorPickerProps) => (
  <Input.Wrapper label={label}>
    <Group gap={8} mt={6}>
      {CATEGORY_COLORS.map((color) => (
        <Tooltip key={color} label={color} withArrow>
          <ColorSwatch
            component="button"
            type="button"
            color={`var(--mantine-color-${color}-6)`}
            size={26}
            onClick={() => onChange(color)}
            aria-label={color}
            aria-pressed={value === color}
            style={{ cursor: "pointer", color: "white" }}
          >
            {value === color && <CheckIcon size={11} />}
          </ColorSwatch>
        </Tooltip>
      ))}
    </Group>
  </Input.Wrapper>
);

export default CategoryColorPicker;
