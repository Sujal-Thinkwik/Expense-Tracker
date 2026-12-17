import { Input, SegmentedControl } from "@mantine/core";
import type { TransactionType } from "@/types";
import { TYPE_COLOR, TYPE_OPTIONS } from "../category.constants";

type CategoryTypeFieldProps = {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
};

/** Credit / Debit switch, coloured by the chosen type. */
const CategoryTypeField = ({ value, onChange }: CategoryTypeFieldProps) => (
  <Input.Wrapper label="Type">
    <SegmentedControl
      fullWidth
      mt={6}
      data={TYPE_OPTIONS}
      value={value}
      onChange={(next) => onChange(next as TransactionType)}
      color={TYPE_COLOR[value]}
    />
  </Input.Wrapper>
);

export default CategoryTypeField;
