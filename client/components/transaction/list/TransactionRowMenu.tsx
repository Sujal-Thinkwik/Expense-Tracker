import { ActionIcon, Menu } from "@mantine/core";
import { IoCreateOutline, IoEllipsisVertical, IoTrashOutline } from "react-icons/io5";
import { openTransactionForm } from "../form/TransactionForm";
import type { Transaction } from "../transaction.types";

type TransactionRowMenuProps = {
  transaction: Transaction;
  onDelete: (transaction: Transaction) => void;
};

/** The ⋮ menu in a row: edit, delete. */
const TransactionRowMenu = ({ transaction, onDelete }: TransactionRowMenuProps) => (
  <Menu position="bottom-end" shadow="md" radius="md" width={190} withinPortal withArrow arrowSize={8}>
    <Menu.Target>
      <ActionIcon
        variant="subtle"
        color="gray"
        radius="xl"
        aria-label={`Actions for ${transaction.category.name} transaction`}
      >
        <IoEllipsisVertical size={16} />
      </ActionIcon>
    </Menu.Target>
    <Menu.Dropdown>
      <Menu.Item
        leftSection={<IoCreateOutline size={16} />}
        onClick={() => openTransactionForm(transaction.type, transaction)}
      >
        Edit transaction
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item color="red" leftSection={<IoTrashOutline size={16} />} onClick={() => onDelete(transaction)}>
        Delete transaction
      </Menu.Item>
    </Menu.Dropdown>
  </Menu>
);

export default TransactionRowMenu;
