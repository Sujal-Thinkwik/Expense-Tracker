"use client";

import { getErrorMessage } from "@/services/getErrorMessage";
import { useResetPasswordMutation } from "@/services/auth.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Stack, Text, PasswordInput, Title } from "@mantine/core";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { resetPasswordSchema, type ResetPasswordFormValues } from "../shared/auth.schema";
import { PASSWORD_HINT } from "../shared/password.schema";

const ResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const { control, handleSubmit } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      const response = await resetPassword({ token, ...values }).unwrap();
      toast.success(response.message);
      router.replace("/signin");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not reset your password"));
    }
  };

  if (!token) {
    return (
      <Stack gap="md" py="md">
        <Title order={3}>Reset link unavailable</Title>
        <Text c="dimmed">This reset link is missing or invalid. Please request a new link.</Text>
        <Button component="a" href="/forgot-password" fullWidth>Request new link</Button>
      </Stack>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="lg" py="md">
        {/* <div>
          <Title order={3}>Reset password</Title>
          <Text fz="sm" c="dimmed" mt={4}>Choose a new password for your account.</Text>
        </div> */}
        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordInput label="New password" placeholder="Choose a strong password" description={PASSWORD_HINT} withAsterisk {...field} error={fieldState.error?.message} />
          )}
        />
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordInput label="Confirm password" placeholder="Type it again" withAsterisk {...field} error={fieldState.error?.message} />
          )}
        />
        <Button type="submit" fullWidth loading={isLoading}>Reset password</Button>
      </Stack>
    </form>
  );
};

export default ResetPasswordForm;
