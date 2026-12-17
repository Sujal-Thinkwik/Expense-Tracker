"use client";

import { getErrorMessage } from "@/services/getErrorMessage";
import { useForgotPasswordMutation } from "@/services/auth.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Divider, Stack, Text, TextInput, Title } from "@mantine/core";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../shared/auth.schema";

const ForgotPasswordForm = () => {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const { control, handleSubmit, reset } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      const response = await forgotPassword(values).unwrap();
      toast.success(response.message);
      reset();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not send reset instructions"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="lg" py="xs">
        {/* <div>
          <Title order={3}>Forgot password</Title>
          <Text fz="sm" c="dimmed" mt={4}>Enter your email and we&apos;ll send you a reset link.</Text>
        </div> */}
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <TextInput
              label="Email"
              placeholder="your@email.com"
              withAsterisk
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />
        <Button type="submit" fullWidth loading={isLoading}>
          Send reset link
        </Button>
        <Divider
          labelPosition="center"
          label={
            <Link
              href="/signin"
              style={{ textAlign: "center", textDecoration: "none" }}
            >
              <Text fz="sm" c="primary" fw={600}>
                Back to Sign In
              </Text>
            </Link>
          }
        />
      </Stack>
    </form>
  );
};

export default ForgotPasswordForm;
