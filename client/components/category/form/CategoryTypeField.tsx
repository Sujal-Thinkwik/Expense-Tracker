import { Input, SegmentedControl } from "@mantine/core";
import { TYPE_COLOR, TYPE_OPTIONS, type TransactionType } from "../category.types";

type CategoryTypeFieldProps = {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
};

/** Income / Expense switch, coloured by the chosen type. */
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
