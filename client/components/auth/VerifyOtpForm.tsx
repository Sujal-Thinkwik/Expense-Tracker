"use client";

import {
  Anchor,
  Button,
  Center,
  Group,
  PinInput,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IoArrowBack } from "react-icons/io5";
import { toast } from "sonner";
import {
  type TwoFactorChallenge,
  useResendOtpMutation,
  useVerifyOtpMutation,
} from "@/services/auth.service";
import { getErrorMessage } from "@/services/getErrorMessage";

const CODE_LENGTH = 6;
/** Seconds to wait before another code can be requested. */
const RESEND_COOLDOWN = 30;

/** Errors that end this attempt: the user has to enter their password again. */
const START_OVER = ["OTP_EXPIRED", "OTP_INVALID", "OTP_LOCKED"];

const errorCode = (error: unknown) =>
  (error as { data?: { error?: string } })?.data?.error;

/** 272 -> "4:32" */
const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

type VerifyOtpFormProps = {
  challenge: TwoFactorChallenge;
  /** Back to the email and password step. */
  onBack: () => void;
};

/**
 * Second step of a two-factor sign-in, shown in place of the sign-in form:
 * the 6-digit code emailed to the user.
 */
const VerifyOtpForm = ({
  challenge: initialChallenge,
  onBack,
}: VerifyOtpFormProps) => {
  const router = useRouter();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  const [challenge, setChallenge] = useState(initialChallenge);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  // Counted from when each code was sent.
  const [expiresAt, setExpiresAt] = useState(
    () => Date.now() + initialChallenge.expiresIn * 1000,
  );
  const [resendAt, setResendAt] = useState(
    () => Date.now() + RESEND_COOLDOWN * 1000,
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const secondsLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const resendIn = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const expired = secondsLeft === 0;

  const submit = async (value = code) => {
    if (value.length !== CODE_LENGTH) {
      setError(`Enter the ${CODE_LENGTH}-digit code`);
      return;
    }
    setError("");
    try {
      const response = await verifyOtp({
        challengeToken: challenge.challengeToken,
        code: value,
      }).unwrap();
      toast.success(response.message || "Signed in successfully");
      router.push(
        response.data?.user.isFirstTime ? "/create-password" : "/dashboard",
      );
    } catch (err) {
      const message = getErrorMessage(err, "Could not verify the code");
      if (START_OVER.includes(errorCode(err) ?? "")) {
        toast.error(message);
        onBack();
        return;
      }
      setError(message);
      setCode("");
    }
  };

  const resend = async () => {
    try {
      const response = await resendOtp({
        challengeToken: challenge.challengeToken,
      }).unwrap();
      if (!response.data) return;
      setChallenge(response.data);
      setExpiresAt(Date.now() + response.data.expiresIn * 1000);
      setResendAt(Date.now() + RESEND_COOLDOWN * 1000);
      setCode("");
      setError("");
      toast.success(response.message || "A new code is on its way");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not send a new code"));
      if (START_OVER.includes(errorCode(err) ?? "")) onBack();
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Stack gap="lg" py="md">
        <Stack gap={6} align="center" ta="center">
          {/* <ThemeIcon size={56} radius="xl" variant="light" color="primary">
            <IoMailOpenOutline size={28} />
          </ThemeIcon> */}
          {/* <Title order={5}>Check your email</Title> */}
          <Text fz="xs" c="dimmed">
            We sent a {CODE_LENGTH}-digit sign-in code to{" "}
            <Text span fw={600} c="dark">
              {challenge.email}
            </Text>
          </Text>
        </Stack>

        <Stack gap={6}>
          <Center>
            <PinInput
              length={CODE_LENGTH}
              type="number"
              oneTimeCode
              autoFocus
              size="lg"
              value={code}
              onChange={(value) => {
                setCode(value);
                if (error) setError("");
              }}
              onComplete={(value) => !isVerifying && !expired && submit(value)}
              error={!!error}
              disabled={expired}
              ariaLabel="Sign-in code"
            />
          </Center>
          <Text fz="sm" ta="center" c={error || expired ? "red" : "dimmed"}>
            {error ||
              (expired
                ? "This code has expired. Send a new one."
                : `Code expires in ${formatTime(secondsLeft)}`)}
          </Text>
        </Stack>

        <Button
          type="submit"
          color="primary"
          fullWidth
          loading={isVerifying}
          disabled={expired}
        >
          Verify and sign in
        </Button>

        <Group justify="space-between">
          <Anchor
            component="button"
            type="button"
            fz="sm"
            c="dimmed"
            td='none'
            onClick={onBack}
          >
            <Group gap={4}>
              <IoArrowBack size={14} />
              Back to sign in
            </Group>
          </Anchor>
          <Anchor
            component="button"
            type="button"
            fz="sm"
            fw={600}
            td='none'
            disabled={resendIn > 0 || isResending}
            onClick={resend}
            c={resendIn > 0 ? "dimmed" : "primary"}
            style={{ cursor: resendIn > 0 ? "default" : "pointer" }}
          >
            {isResending
              ? "Sending…"
              : resendIn > 0
                ? `Resend code in ${resendIn}s`
                : "Resend code"}
          </Anchor>
        </Group>
      </Stack>
    </form>
  );
};

export default VerifyOtpForm;
