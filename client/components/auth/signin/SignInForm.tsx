"use client";

import {
  Button,
  Divider,
  PasswordInput,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  SIGN_IN_INITIAL_VALUES,
  SignInFormValues,
  signInSchema,
} from "../shared/auth.schema";
import { type TwoFactorChallenge, useSignInMutation } from "@/services/auth.service";
import { toast } from "sonner";
import { useRouter } from 'next/navigation' 
import { useState } from "react";
import VerifyOtpForm from "../verify-otp/VerifyOtpForm";

const SignInForm = () => {
  const router = useRouter();
  const [signIn, { isLoading: isSigningIn }] = useSignInMutation();
  // Set when two-factor is on: the code step replaces this form.
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    reset,
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: SIGN_IN_INITIAL_VALUES,
  });

  const onSubmit = async (values: SignInFormValues) => {
    try {
      const response = await signIn(values).unwrap();
      const data = response.data;
      toast.success(response?.message || "Signed in successfully");
      reset();

      // Two-factor on: a code was emailed; ask for it next.
      if (data && "twoFactorRequired" in data) {
        setChallenge(data);
        return;
      }
      // First sign-in after registering: create a password before using the app.
      router.push(data?.user.isFirstTime ? "/create-password" : "/dashboard");
    } catch (error: unknown) {
      const errorMessage =
        typeof error === "object" && error !== null && "data" in error
          ? (error as { data?: { message?: string } }).data?.message
          : undefined;

      toast.error(
        errorMessage ||
          (error instanceof Error
            ? error.message
            : "Something went wrong while signing up."),
      );
    }
  };

  if (challenge) {
    return <VerifyOtpForm challenge={challenge} onBack={() => setChallenge(null)} />;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="lg" py="md">
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <TextInput
              label="Email"
              placeholder="your@email.com"
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <PasswordInput
              label="Password"
              placeholder="Enter password"
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Link href="/forgot-password" style={{ alignSelf: "flex-end", textDecoration: "none" }}>
          <Text fz="sm" c="primary" fw={600}>Forgot password?</Text>
        </Link>

        <Button
          type="submit"
          color="primary"
          fullWidth
          loading={isSigningIn || isSubmitting}
        >
          Sign In
        </Button>
      </Stack>

      <Divider
        label={
          <>
            <Text fz="xs">Don&apos;t have an account?</Text>
            &nbsp;
            <Link href="/signup">
              <Text fz="xs" c="primary" fw={600}>
                Sign up
              </Text>
            </Link>
          </>
        }
        labelPosition="center"
      />
    </form>
  );
};

export default SignInForm;
