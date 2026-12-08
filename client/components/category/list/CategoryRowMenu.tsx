import { ActionIcon, Menu } from "@mantine/core";
import { IoCreateOutline, IoEllipsisVertical, IoEyeOutline, IoTrashOutline } from "react-icons/io5";
import type { Category } from "../category.types";
import type { CategoryActions } from "../hooks/useCategoryActions";

type CategoryRowMenuProps = {
  category: Category;
  actions: CategoryActions;
};

/** The ⋮ menu in a row: view, edit, delete. */
const CategoryRowMenu = ({ category, actions }: CategoryRowMenuProps) => (
  <Menu
    position="bottom-end"
    shadow="md"
    radius="md"
    width={190}
    withinPortal
    withArrow
    arrowSize={8}
  >
    <Menu.Target>
      <ActionIcon
        variant="subtle"
        color="gray"
        radius="xl"
        aria-label={`Actions for ${category.name}`}
      >
        <IoEllipsisVertical size={16} />
      </ActionIcon>
    </Menu.Target>
    <Menu.Dropdown>
      <Menu.Item leftSection={<IoEyeOutline size={16} />} onClick={() => actions.view(category)}>
        View details
      </Menu.Item>
      <Menu.Item leftSection={<IoCreateOutline size={16} />} onClick={() => actions.edit(category)}>
        Edit details
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item
        color="red"
        leftSection={<IoTrashOutline size={16} />}
        onClick={() => actions.remove(category)}
      >
        Delete category
      </Menu.Item>
    </Menu.Dropdown>
  </Menu>
);

export default CategoryRowMenu;
