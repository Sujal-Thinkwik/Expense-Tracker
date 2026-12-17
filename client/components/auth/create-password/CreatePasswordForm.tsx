"use client";

import { getErrorMessage, getFieldErrors } from "@/services/getErrorMessage";
import { useCreatePasswordMutation } from "@/services/user.service";
import { useAppSelector } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Center, Loader, PasswordInput, Stack, Text, Title } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { queueWalkthrough } from "@/components/walkthrough/walkthroughQueue";
import { type CreatePasswordFormValues, createPasswordSchema } from "../shared/auth.schema";
import { PASSWORD_HINT } from "../shared/password.schema";

/** First sign-in after registering: the user creates their password, then goes to the app. */
const CreatePasswordForm = () => {
  const router = useRouter();
  // The user is restored from localStorage, which only exists in the browser.
  const mounted = useMounted();
  const user = useAppSelector((state) => state.app.auth.user);
  const isLoggedIn = useAppSelector((state) => state.app.auth.isLoggedIn);
  const [createPassword, { isLoading }] = useCreatePasswordMutation();

  // Only for a signed-in user on their first sign-in.
  const allowed = mounted && isLoggedIn && Boolean(user?.isFirstTime);
  useEffect(() => {
    if (!mounted) return;
    if (!isLoggedIn) router.replace("/signin");
    else if (!user?.isFirstTime) router.replace("/dashboard");
  }, [mounted, isLoggedIn, user?.isFirstTime, router]);

  const { control, handleSubmit, setError } = useForm<CreatePasswordFormValues>({
    resolver: zodResolver(createPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: CreatePasswordFormValues) => {
    try {
      const response = await createPassword(values).unwrap();
      toast.success(response.message || "Password created");
      // First login is complete: show the walkthrough when the app opens.
      if (user) queueWalkthrough(user.id);
      router.replace("/dashboard");
    } catch (error) {
      const details = getFieldErrors(error);
      if (details.password) setError("password", { message: details.password });
      if (details.confirmPassword) setError("confirmPassword", { message: details.confirmPassword });
      toast.error(getErrorMessage(error, "Could not create the password"));
    }
  };

  if (!allowed) {
    return (
      <Center py="xl">
        <Loader size="sm" />
      </Center>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="lg" py="md">
        {/* <div>
          <Title order={3} fw={700}>
            Create your password
          </Title>
          <Text fz="sm" c="dimmed" mt={4}>
            Welcome{user?.firstName ? `, ${user.firstName}` : ""}! This is your first sign-in, so set
            the password you&apos;ll use from now on.
          </Text>
        </div> */}

        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordInput
              label="New password"
              placeholder="Choose a strong password"
              description={PASSWORD_HINT}
              withAsterisk
              data-autofocus
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="confirmPassword"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordInput
              label="Confirm password"
              placeholder="Type it again"
              withAsterisk
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Button type="submit" color="primary" fullWidth loading={isLoading}>
          Create password
        </Button>
      </Stack>
    </form>
  );
};

export default CreatePasswordForm;
