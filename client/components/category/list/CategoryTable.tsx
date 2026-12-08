import { Table } from "@mantine/core";
import type { Category } from "../category.types";
import CategoryRow from "./CategoryRow";

type CategoryTableProps = {
  categories: Category[];
  onDelete: (category: Category) => void;
};

const CategoryTable = ({ categories, onDelete }: CategoryTableProps) => (
  <Table.ScrollContainer minWidth={600}>
    <Table verticalSpacing="sm" highlightOnHover>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Name</Table.Th>
          <Table.Th>Type</Table.Th>
          <Table.Th>Description</Table.Th>
          <Table.Th w={80} ta="center">
            Action
          </Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {categories.map((category) => (
          <CategoryRow key={category.id} category={category} onDelete={onDelete} />
        ))}
      </Table.Tbody>
    </Table>
  </Table.ScrollContainer>
);

export default CategoryTable;
