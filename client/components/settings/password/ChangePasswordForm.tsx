"use client";

import { getErrorMessage, getFieldErrors } from "@/services/getErrorMessage";
import { useChangePasswordMutation } from "@/services/user.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Group, PasswordInput, SimpleGrid, Stack } from "@mantine/core";
import { Controller, useForm } from "react-hook-form";
import { IoInformationCircleOutline } from "react-icons/io5";
import { toast } from "sonner";
import { PASSWORD_HINT } from "@/components/auth/shared/password.schema";
import { type PasswordFormValues, passwordFormSchema } from "../shared/settings.schema";

const EMPTY: PasswordFormValues = { currentPassword: "", newPassword: "", confirmPassword: "" };
const FIELDS = ["currentPassword", "newPassword", "confirmPassword"] as const;

/** Change password. Other devices are signed out; this one stays signed in. */
const ChangePasswordForm = () => {
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const { control, handleSubmit, reset, setError } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: EMPTY,
  });

  const onSubmit = async (values: PasswordFormValues) => {
    try {
      await changePassword(values).unwrap();
      toast.success("Password changed. Other devices have been signed out.");
      reset(EMPTY);
    } catch (error) {
      const details = getFieldErrors(error);
      for (const field of FIELDS) {
        if (details[field]) setError(field, { message: details[field] });
      }
      toast.error(getErrorMessage(error, "Could not change your password"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <Controller
          name="currentPassword"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordInput
              label="Current password"
              autoComplete="current-password"
              {...field}
              placeholder="Current password"
              error={fieldState.error?.message}
            />
          )}
        />
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <Controller
            name="newPassword"
            control={control}
            render={({ field, fieldState }) => (
              <PasswordInput
                label="New password"
                description={PASSWORD_HINT}
                autoComplete="new-password"
                {...field}
                placeholder="New password"
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field, fieldState }) => (
              <PasswordInput
                label="Confirm new password"
                description="Type it again"
                autoComplete="new-password"
                {...field}  
                placeholder="Confirm new password"
                error={fieldState.error?.message}
              />
            )}
          />
        </SimpleGrid>

        <Alert variant="light" color="gray" icon={<IoInformationCircleOutline size={18} />}>
          Changing your password signs you out on all other devices.
        </Alert>

        <Group justify="flex-end">
          <Button type="submit" loading={isLoading}>
            Update password
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

export default ChangePasswordForm;
