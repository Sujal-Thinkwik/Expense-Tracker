"use client";

import { Button, Group, Modal, Text } from "@mantine/core";

type ConfirmDeleteModalProps = {
  opened: boolean;
  title: string;
  message: React.ReactNode;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  opened,
  title,
  message,
  loading,
  onConfirm,
  onClose,
}) => (
  <Modal opened={opened} onClose={onClose} title={title} centered radius="lg">
    <Text fz="sm" c="dimmed">
      {message}
    </Text>
    <Group justify="flex-end" mt="lg">
      <Button variant="default" onClick={onClose} disabled={loading}>
        Cancel
      </Button>
      <Button color="red" onClick={onConfirm} loading={loading}>
        Delete
      </Button>
    </Group>
  </Modal>
);

export default ConfirmDeleteModal;
