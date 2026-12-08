"use client";

import { Button, Group, type MantineSize, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { type ReactNode, useState } from "react";

let modalCount = 0;
const nextModalId = (prefix: string) => `${prefix}-${++modalCount}`;

type OpenAppModalOptions = {
  title?: ReactNode;
  children: ReactNode;
  size?: MantineSize | number;
  /** Reuse an id to replace an already-open modal. */
  modalId?: string;
};

/** Opens a modal with any content. Returns its id, for closeAppModal(id). */
export const openAppModal = ({ title, children, size = "md", modalId }: OpenAppModalOptions) => {
  const id = modalId ?? nextModalId("app-modal");
  modals.open({
    modalId: id,
    title: title ? <Text fw={700}>{title}</Text> : undefined,
    withCloseButton: Boolean(title),
    size,
    children,
    styles: {
     header:{
      backgroundColor: "#f5f5f5",
     },
     body: {
      paddingTop: "15px",
     }
    }
  });
  return id;
};

/** Closes one modal by id, or every open modal when called without one. */
export const closeAppModal = (id?: string) => (id ? modals.close(id) : modals.closeAll());

type ConfirmOptions = {
  title: ReactNode;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  color?: string;
  icon?: ReactNode;
  onConfirm: () => void | Promise<void>;
};

const ConfirmContent = ({
  modalId,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  color = "primary",
  icon,
  onConfirm,
}: ConfirmOptions & { modalId: string }) => {
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      modals.close(modalId);
    } catch {
      // The caller reports the error (e.g. a toast); keep the modal open.
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="xs" align={icon ? "center" : "stretch"} pt={icon ? "sm" : 0}>
      {icon}
      {icon && (
        <Text fw={700} fz="lg" ta="center" mt="xs">
          {title}
        </Text>
      )}
      <Text fz="sm" c="dimmed" ta={icon ? "center" : "left"}>
        {message}
      </Text>
      <Group grow={Boolean(icon)} justify="flex-end" mt="lg" w="100%">
        <Button variant="default" onClick={() => modals.close(modalId)} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button color={color} onClick={confirm} loading={loading}>
          {confirmLabel}
        </Button>
      </Group>
    </Stack>
  );
};

/** Opens a yes/no confirmation. Returns its id. */
export const openConfirmModal = (options: ConfirmOptions) => {
  const id = nextModalId("confirm");
  modals.open({
    modalId: id,
    // With an icon, the title sits inside the centred body instead of the header.
    title: options.icon ? undefined : <Text fw={700}>{options.title}</Text>,
    withCloseButton: !options.icon,
    size: "sm",
    children: <ConfirmContent modalId={id} {...options} />,
  });
  return id;
};
